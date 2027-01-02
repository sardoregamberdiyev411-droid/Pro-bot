import { api, db } from 'sdk';
import { users, groupSettings, groupMembers, chats, groupWordChains, groupGames, riddleScores } from '../schema.js';
import { eq, sql } from 'sdk/db';
import { isGroupAdministrator } from '../lib/moderation.js';
import { OWNER_USER_ID } from '../lib/config.js';
import { languageOf, t } from '../lib/i18n.js';
import { syncChatCommands } from '../lib/commandMenu.js';
import { quizQuestion } from '../lib/quiz.js';
import { dailyGroupPrompt } from '../lib/groupPrompt.js';
import { dailyGroupChallenge } from '../lib/groupChallenge.js';
import { dailyDebate } from '../lib/debate.js';
import { dailyRiddle } from '../lib/riddle.js';
import { dailyJoke } from '../lib/jokes.js';
import { dailyStartWord, requiredFirstLetter } from '../lib/wordChain.js';
import { startGroupGame, castGroupGameVote, resolveGroupGameStage, renderGroupGame } from '../lib/groupGameEngine.js';
import { callGroupMembers } from '../lib/groupCall.js';

async function callbackRequesterIsAdmin(chatId, userId) {
  try {
    const member = await api.getChatMember({ chat_id: chatId, user_id: userId });
    return isGroupAdministrator(member);
  } catch {
    return false;
  }
}

async function settingsFor(chatId) {
  let settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get();
  if (!settings) {
    await db.insert(groupSettings).values({
      chatId, moderationEnabled: 1, language: 'uz', autoEventsEnabled: 1,
      autoMuteEnabled: 0, antiLinksEnabled: 0, antiMentionsEnabled: 0,
      lastEventAt: Math.floor(Date.now() / 1000), updatedAt: new Date(),
    }).run();
    settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get();
  }
  return settings;
}

function mainKeyboard(lang) {
  return { inline_keyboard: [
    [{ text: t(lang, 'menuCommunity'), callback_data: 'menu:community' }],
    [{ text: t(lang, 'menuHidden'), callback_data: 'menu:hidden' }, { text: t(lang, 'menuHelp'), callback_data: 'menu:help' }],
  ] };
}

function adminHomeKeyboard(groupId, lang) {
  return { inline_keyboard: [
    [{ text: t(lang, 'adminModeration'), callback_data: `adminmenu:${groupId}:moderation` }],
    [{ text: t(lang, 'adminAutomation'), callback_data: `adminmenu:${groupId}:automation` }],
    [{ text: t(lang, 'menuGames'), callback_data: `adminmenu:${groupId}:games` }, { text: t(lang, 'menuStats'), callback_data: `adminmenu:${groupId}:stats` }],
    [{ text: t(lang, 'adminWarnings'), callback_data: `adminmenu:${groupId}:warnings` }],
    [{ text: t(lang, 'adminCalloutAll'), callback_data: `adminmenu:${groupId}:callall` }],
    [{ text: t(lang, 'adminCalloutActive'), callback_data: `adminmenu:${groupId}:callactive` }],
  ] };
}

function adminGamesKeyboard(groupId, lang, hasActiveGame = false) {
  const labels = { quiz:'gameQuiz', poll:'gamePoll', riddle:'gameRiddle', debate:'gameDebate', challenge:'gameChallenge', joke:'gameJoke', chain:'gameChain', detective:'gameDetective', roles:'gameRoles', survival:'gameSurvival', teams:'gameTeams' };
  const kinds = Object.keys(labels);
  const rows = [];
  for (let i = 0; i < kinds.length; i += 2) rows.push(kinds.slice(i, i + 2).map(kind => ({ text:t(lang, labels[kind]), callback_data:`adminmenu:${groupId}:game:${kind}` })));
  if (hasActiveGame) rows.push([{ text:t(lang, 'adminAdvance'), callback_data:`adminmenu:${groupId}:advance` }]);
  rows.push([{ text:t(lang, 'adminBack'), callback_data:`adminmenu:${groupId}:home` }]);
  return { inline_keyboard: rows };
}

function adminSettingsKeyboard(groupId, lang, settings, section) {
  const state = value => value ? t(lang, 'enabled') : t(lang, 'disabled');
  const rows = section === 'moderation' ? [
    [{ text:`${t(lang,'toggleMod')}: ${state(settings.moderationEnabled !== 0)}`, callback_data:`adminmenu:${groupId}:toggle:moderation` }],
    [{ text:`${t(lang,'toggleLinks')}: ${state(settings.antiLinksEnabled === 1)}`, callback_data:`adminmenu:${groupId}:toggle:antiLinks` }],
    [{ text:`${t(lang,'toggleMentions')}: ${state(settings.antiMentionsEnabled === 1)}`, callback_data:`adminmenu:${groupId}:toggle:antiMentions` }],
  ] : [
    [{ text:`${t(lang,'toggleEvents')}: ${state(settings.autoEventsEnabled !== 0)}`, callback_data:`adminmenu:${groupId}:toggle:autoEvents` }],
    [{ text:`${t(lang,'toggleAutoMute')}: ${state(settings.autoMuteEnabled === 1)}`, callback_data:`adminmenu:${groupId}:toggle:autoMute` }],
  ];
  rows.push([{ text:t(lang,'adminBack'), callback_data:`adminmenu:${groupId}:home` }]);
  return { inline_keyboard: rows };
}

function adminSettingsText(lang, settings, section) {
  if (section === 'moderation') {
    const explanation = lang === 'ru'
      ? 'Модерация удаляет спам и чрезмерно частые сообщения. Фильтр ссылок блокирует любую ссылку; фильтр упоминаний — от 5 упоминаний в одном сообщении. Администраторы исключены из автоматической модерации.'
      : lang === 'en'
        ? 'Moderation deletes spam and rapid flooding. The link filter blocks any link; the mention filter blocks 5 or more mentions in one message. Administrators are excluded from automatic moderation.'
        : 'Moderatsiya spam va juda tez yuborilgan xabarlarni o‘chiradi. Havola filtri har qanday havolani, mention filtri esa bitta xabardagi 5 yoki undan ortiq belgilashni bloklaydi. Adminlarga avtomatik moderatsiya qo‘llanmaydi.';
    return `${t(lang,'adminModeration')}\n\n${explanation}\n\n${t(lang,'toggleMod')}: ${settings.moderationEnabled!==0?t(lang,'enabled'):t(lang,'disabled')}\n${t(lang,'toggleLinks')}: ${settings.antiLinksEnabled===1?t(lang,'enabled'):t(lang,'disabled')}\n${t(lang,'toggleMentions')}: ${settings.antiMentionsEnabled===1?t(lang,'enabled'):t(lang,'disabled')}`;
  }
  const explanation = lang === 'ru'
    ? 'Автоограничение: 3 автоматических предупреждения за 24 часа = ограничение на 10 минут.'
    : lang === 'en'
      ? 'Auto-restriction: 3 automatic warnings within 24 hours = a 10-minute restriction.'
      : 'Avto-cheklash: 24 soatda 3 ta avtomatik ogohlantirish = 10 daqiqalik cheklov.';
  return `${t(lang,'adminAutomation')}\n\n${settings.autoEventsEnabled!==0?t(lang,'eventsEnabled'):t(lang,'eventsDisabled')}\n${settings.autoMuteEnabled===1?t(lang,'autoMuteOnAlert'):t(lang,'autoMuteOffAlert')}\n${explanation}`;
}

async function startGroupActivity(groupId, kind, lang, startedBy) {
  const seed = Date.now() + Math.abs(Number(groupId));
  if (['detective','roles','survival','teams'].includes(kind)) {
    const state = startGroupGame(lang, kind);
    if (!state) throw new Error('Unknown game');
    state.startedBy = startedBy;
    state.startedAt = Math.floor(Date.now() / 1000);
    const view = renderGroupGame(lang, state);
    const sent = await api.sendMessage({ chat_id:groupId, text:view.text, reply_markup:{inline_keyboard:view.keyboard} });
    state.messageId = sent?.message_id || sent?.result?.message_id || null;
    await db.insert(groupGames).values({ chatId:groupId, state:JSON.stringify(state), updatedAt:state.startedAt })
      .onConflictDoUpdate({ target:groupGames.chatId, set:{state:JSON.stringify(state),updatedAt:state.startedAt} }).run();
    return;
  }
  if (kind === 'quiz') {
    const q=quizQuestion(lang,seed);
    await api.sendPoll({chat_id:groupId,question:q.question,options:q.options.map(option=>({text:option})),type:'quiz',correct_option_id:q.correct,explanation:q.explanation,is_anonymous:true});
  } else if (kind === 'poll') {
    const p=dailyGroupPrompt(lang,seed);
    await api.sendPoll({chat_id:groupId,question:p.question,options:p.options,is_anonymous:false,allows_multiple_answers:false});
  } else if (kind === 'riddle') {
    const riddle=dailyRiddle(lang,seed), now=Math.floor(Date.now()/1000);
    const sent=await api.sendMessage({chat_id:groupId,text:`🧩 ${riddle.question}`});
    const state={kind:'riddle',status:'active',question:riddle.question,answers:riddle.answers,displayAnswer:riddle.displayAnswer,startedBy,startedAt:now,messageId:sent?.message_id||sent?.result?.message_id||null};
    await db.insert(groupGames).values({chatId:groupId,state:JSON.stringify(state),updatedAt:now})
      .onConflictDoUpdate({target:groupGames.chatId,set:{state:JSON.stringify(state),updatedAt:now}}).run();
  } else if (kind === 'debate') {
    const d=dailyDebate(lang,seed);
    await api.sendMessage({chat_id:groupId,text:t(lang,'debatePrompt',d.topic,d.left,d.right)});
  } else if (kind === 'challenge') {
    const c=dailyGroupChallenge(lang,seed);
    await api.sendMessage({chat_id:groupId,text:c.intro});
    await api.sendPoll({chat_id:groupId,question:c.question,options:c.options,is_anonymous:false,allows_multiple_answers:false,open_period:300});
  } else if (kind === 'joke') {
    await api.sendMessage({chat_id:groupId,text:`😄 ${dailyJoke(lang,seed)}`});
  } else if (kind === 'chain') {
    const word=dailyStartWord(lang,seed), now=Math.floor(Date.now()/1000);
    await db.insert(groupWordChains).values({chatId:groupId,currentWord:word,usedWords:JSON.stringify([word]),lastUserId:startedBy,promptMessageId:0,turnCount:0,updatedAt:now})
      .onConflictDoUpdate({target:groupWordChains.chatId,set:{currentWord:word,usedWords:JSON.stringify([word]),lastUserId:startedBy,promptMessageId:0,turnCount:0,updatedAt:now}}).run();
    const sent=await api.sendMessage({chat_id:groupId,text:t(lang,'wordChainStarted',word,requiredFirstLetter(word,lang))});
    await db.update(groupWordChains).set({promptMessageId:sent?.message_id||sent?.result?.message_id||0}).where(eq(groupWordChains.chatId,groupId)).run();
  } else throw new Error('Unknown game');
}

function backKeyboard(lang, target = 'home') {
  return { inline_keyboard: [[{ text: t(lang, 'menuBack'), callback_data: `menu:${target}` }]] };
}

function automationKeyboard(lang, s) {
  const enabled = s.autoEventsEnabled !== 0;
  return { inline_keyboard: [
    [{ text: t(lang, enabled ? 'eventsOffButton' : 'eventsOnButton'), callback_data: 'setting:autoEvents' }],
    [{ text: t(lang, 'menuBack'), callback_data: 'menu:settings' }],
  ] };
}
function settingsKeyboard(lang, s) {
  const state = (value) => value ? t(lang, 'enabled') : t(lang, 'disabled');
  return { inline_keyboard: [
    [{ text: `${t(lang, 'toggleMod')}: ${state(s.moderationEnabled !== 0)}`, callback_data: 'setting:moderation' }],
    [{ text: `${t(lang, 'toggleEvents')}: ${state(s.autoEventsEnabled !== 0)}`, callback_data: 'setting:events' }],
    [{ text: `${t(lang, 'toggleAutoMute')}: ${state(s.autoMuteEnabled === 1)}`, callback_data: 'setting:autoMute' }],
    [{ text: `${t(lang, 'toggleLinks')}: ${state(s.antiLinksEnabled === 1)}`, callback_data: 'setting:antiLinks' }],
    [{ text: `${t(lang, 'toggleMentions')}: ${state(s.antiMentionsEnabled === 1)}`, callback_data: 'setting:antiMentions' }],
    [{ text: t(lang, 'menuBack'), callback_data: 'menu:home' }],
  ] };
}

async function showMenu(query, key, lang, chatId) {
  let text;
  let markup = backKeyboard(lang);
  if (key === 'home') {
    text = t(lang, 'help');
    markup = mainKeyboard(lang);
  } else if (key === 'settings') {
    text = t(lang, 'groupMenuIntro');
    markup = { inline_keyboard: [
      [{ text: t(lang, 'toggleMod'), callback_data: 'menu:moderation' }],
      [{ text: t(lang, 'warnUsage').slice(0, 40), callback_data: 'menu:warnings' }],
      [{ text: t(lang, 'toggleEvents'), callback_data: 'menu:automation' }],
      [{ text: t(lang, 'menuSettings'), callback_data: 'menu:controls' }],
      [{ text: t(lang, 'menuBack'), callback_data: 'menu:home' }],
    ] };
  } else if (key === 'controls') {
    const member = await api.getChatMember({ chat_id: chatId, user_id: query.from.id });
    if (!isGroupAdministrator(member)) {
      text = t(lang, 'settingsAdminOnly');
    } else {
      const s = await settingsFor(chatId);
      text = t(lang, 'settingsTitle');
      markup = settingsKeyboard(lang, s);
    }
  } else if (key === 'moderation') {
    text = `${t(lang, 'toggleMod')}\\n\\n/modon — ${t(lang, 'modTurnedOn')}\\n/modoff — ${t(lang, 'modTurnedOff')}\\n/modstatus — ${t(lang, 'modEnabled')}`;
    markup = { inline_keyboard: [
      [{ text: t(lang, 'menuSettings'), callback_data: 'menu:controls' }],
      [{ text: t(lang, 'menuBack'), callback_data: 'menu:settings' }],
    ] };
  } else if (key === 'warnings') {
    text = `${t(lang, 'warnUsage')}\\n${t(lang, 'deleteUsage')}\\n${t(lang, 'muteUsage')}\\n\\n/warn · /warnings · /resetwarns · /del · /mute 10`;
    markup = backKeyboard(lang, 'settings');
  } else if (key === 'automation') {
    const member = await api.getChatMember({ chat_id: chatId, user_id: query.from.id });
    if (!isGroupAdministrator(member)) {
      text = t(lang, 'settingsAdminOnly');
    } else {
      const s = await settingsFor(chatId);
      text = t(lang, 'toggleEvents');
      markup = automationKeyboard(lang, s);
    }
  } else if (key === 'games') {
    text = t(lang, 'gamesInfo');
    markup = { inline_keyboard: [
      [{ text: t(lang, 'gameQuiz'), callback_data: 'game:quiz' }, { text: t(lang, 'gamePoll'), callback_data: 'game:poll' }],
      [{ text: t(lang, 'gameRiddle'), callback_data: 'game:riddle' }, { text: t(lang, 'gameDebate'), callback_data: 'game:debate' }],
      [{ text: t(lang, 'gameChallenge'), callback_data: 'game:challenge' }, { text: t(lang, 'gameJoke'), callback_data: 'game:joke' }],
      [{ text: t(lang, 'gameDetective'), callback_data: 'story:start:detective' }, { text: t(lang, 'gameRoles'), callback_data: 'story:start:roles' }],
      [{ text: t(lang, 'gameSurvival'), callback_data: 'story:start:survival' }, { text: t(lang, 'gameTeams'), callback_data: 'story:start:teams' }],
      [{ text: t(lang, 'gameChain'), callback_data: 'game:chain' }],
      [{ text: t(lang, 'menuBack'), callback_data: 'menu:home' }],
    ] };
  } else if (key === 'community') {
    text = t(lang, 'communityInfo');
  } else if (key === 'hidden') {
    text = t(lang, 'hiddenMenu');
  } else if (key === 'help') {
    text = t(lang, 'helpCommands');
  } else if (key === 'stats') {
    const members = await db.select().from(groupMembers).where(eq(groupMembers.chatId, chatId))
      .orderBy(sql`${groupMembers.messagesCount} DESC, ${groupMembers.lastSeenAt} DESC`).limit(3).all();
    const group = await db.select().from(chats).where(eq(chats.chatId, chatId)).get();
    const totalMembers = await db.$count(groupMembers, eq(groupMembers.chatId, chatId));
    const leaders = members.length
      ? members.map((member, index) => `${index + 1}. ${String(member.firstName || 'User').slice(0, 32)} — ${member.messagesCount}`).join('\n')
      : '—';
    text = t(lang, 'statsGroup', totalMembers, group?.messagesCount || 0, leaders);
  }
  await api.editMessageText({
    chat_id: chatId, message_id: query.message.message_id,
    text, reply_markup: markup,
  });
  await api.answerCallbackQuery({ callback_query_id: query.id });
}

export default async function (query) {
  if (!query?.id) return;
  const chatId = query.message?.chat?.id;
  const chatType = query.message?.chat?.type;
  const groupContext = chatId && ['group', 'supergroup'].includes(chatType);
  const adminTarget = /^adminmenu:(-?\d+):/.exec(query.data || '');
  const languageSettings = groupContext
    ? await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get()
    : adminTarget
      ? await db.select().from(groupSettings).where(eq(groupSettings.chatId, Number(adminTarget[1]))).get()
      : null;
  const userSettings = !groupContext && !adminTarget
    ? await db.select().from(users).where(eq(users.tgId, query.from?.id)).get()
    : null;
  const language = languageOf(languageSettings?.language || userSettings?.language || query.from?.language_code?.slice(0, 2));

  if (query.data === 'owner:refresh') {
    if (chatType !== 'private' || OWNER_USER_ID === 0 || query.from?.id !== OWNER_USER_ID) {
      await api.answerCallbackQuery({ callback_query_id: query.id });
      return;
    }
    const now = Math.floor(Date.now() / 1000);
    const groupFilter = sql`(${chats.type} = 'group' OR ${chats.type} = 'supergroup')`;
    const stats = {
      users: await db.$count(users),
      groups: await db.$count(chats, groupFilter),
      messages: (await db.select({ total: sql`coalesce(sum(${chats.messagesCount}), 0)` }).from(chats).where(groupFilter).get())?.total || 0,
      active7d: await db.$count(users, sql`${users.lastSeenAt} >= ${now - 7 * 86400}`),
      inactive30d: await db.$count(users, sql`${users.lastSeenAt} < ${now - 30 * 86400}`),
      uz: await db.$count(users, eq(users.language, 'uz')),
      ru: await db.$count(users, eq(users.language, 'ru')),
      en: await db.$count(users, eq(users.language, 'en')),
    };
    await api.editMessageText({
      chat_id: chatId, message_id: query.message.message_id,
      text: t(language, 'stats', stats),
      reply_markup: { inline_keyboard: [[{ text: t(language, 'ownerRefresh'), callback_data: 'owner:refresh' }]] },
    });
    await api.answerCallbackQuery({ callback_query_id: query.id });
    return;
  }

  const adminMenuMatch = /^adminmenu:(-?\d+):(home|moderation|automation|warnings|games|stats|callall|callactive|call|advance|toggle:autoEvents|toggle:moderation|toggle:autoMute|toggle:antiLinks|toggle:antiMentions|game:(?:quiz|poll|riddle|debate|challenge|joke|chain|detective|roles|survival|teams))$/.exec(query.data || '');
  if (adminMenuMatch) {
    const groupId = Number(adminMenuMatch[1]);
    const section = adminMenuMatch[2];
    if (chatType !== 'private' || !Number.isSafeInteger(groupId)) {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'privateOnly'), show_alert: true });
      return;
    }
    try {
      const member = await api.getChatMember({ chat_id: groupId, user_id: query.from.id });
      if (!isGroupAdministrator(member)) {
        await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'settingsAdminOnly'), show_alert: true });
        return;
      }
      const settings = await settingsFor(groupId);
      let body;
      let keyboard;
      if (section === 'call' || section === 'callall' || section === 'callactive') {
        const mode = section === 'callactive' ? 'active' : 'all';
        const result = await callGroupMembers(groupId, mode);
        const response = result.ok
          ? t(language, mode === 'active' ? 'calloutActiveDone' : 'calloutAllDone', result.sent, result.messages)
          : result.reason === 'cooldown'
            ? t(language, 'calloutCooldown', Math.ceil(result.remainingSeconds / 60))
            : result.reason === 'partial'
              ? t(language, 'calloutPartial', result.sent, result.total)
              : t(language, 'calloutEmpty');
        await api.answerCallbackQuery({ callback_query_id: query.id, text: response, show_alert: true });
        return;
      } else if (section.startsWith('toggle:')) {
        const fields = {'toggle:autoEvents':'autoEventsEnabled','toggle:moderation':'moderationEnabled','toggle:autoMute':'autoMuteEnabled','toggle:antiLinks':'antiLinksEnabled','toggle:antiMentions':'antiMentionsEnabled'};
        const field = fields[section];
        const current = field === 'moderationEnabled' || field === 'autoEventsEnabled' ? settings[field] !== 0 : settings[field] === 1;
        await db.update(groupSettings).set({[field]:current?0:1,updatedAt:new Date()}).where(eq(groupSettings.chatId,groupId)).run();
        const updatedSettings=await settingsFor(groupId);
        const page=['moderationEnabled','antiLinksEnabled','antiMentionsEnabled'].includes(field)?'moderation':'automation';
        body=adminSettingsText(language,updatedSettings,page);
        keyboard=adminSettingsKeyboard(groupId,language,updatedSettings,page);
      } else if (section.startsWith('game:')) {
        await startGroupActivity(groupId, section.slice(5), language, query.from.id);
        await api.answerCallbackQuery({callback_query_id:query.id,text:t(language,'gameStarted')}); return;
      } else if (section === 'advance') {
        const saved=await db.select().from(groupGames).where(eq(groupGames.chatId,groupId)).get();
        const state=saved?JSON.parse(saved.state):null;
        if (!state || state.status !== 'active' || !['detective','roles','survival','teams'].includes(state.kind)) { await api.answerCallbackQuery({callback_query_id:query.id,text:language==='ru'?'Нет активной стратегической игры.':language==='en'?'There is no active strategy game.':'Hozir faol strategik o‘yin yo‘q.',show_alert:true}); return; }
        const updated=resolveGroupGameStage(state);
        if (!updated) { await api.answerCallbackQuery({callback_query_id:query.id,text:language==='ru'?'Нужно минимум два участника, чтобы продолжить.':language==='en'?'At least two members must vote before advancing.':'Keyingi bosqich uchun kamida ikki a’zo ovoz berishi kerak.',show_alert:true}); return; }
        const now=Math.floor(Date.now()/1000);
        await db.update(groupGames).set({state:JSON.stringify(updated),updatedAt:now}).where(eq(groupGames.chatId,groupId)).run();
        const view=renderGroupGame(language,updated);
        if(view && state?.messageId) await api.editMessageText({chat_id:groupId,message_id:state.messageId,text:view.text,reply_markup:{inline_keyboard:view.keyboard}});
        body=t(language,'menuGames'); keyboard=adminGamesKeyboard(groupId,language,updated.status==='active');
      } else if (section === 'stats') {
        const members=await db.select().from(groupMembers).where(eq(groupMembers.chatId,groupId)).orderBy(sql`${groupMembers.messagesCount} DESC, ${groupMembers.lastSeenAt} DESC`).limit(3).all();
        const group=await db.select().from(chats).where(eq(chats.chatId,groupId)).get();
        const total=await db.$count(groupMembers,eq(groupMembers.chatId,groupId));
        const leaders=members.length?members.map((m,i)=>`${i+1}. ${String(m.firstName||'User').slice(0,32)} — ${m.messagesCount}`).join('\n'):'—';
        const scores=await db.select().from(riddleScores).where(eq(riddleScores.chatId,groupId)).orderBy(sql`${riddleScores.points} DESC, ${riddleScores.solvedCount} DESC`).limit(5).all();
        const riddleLeaders=scores.length?scores.map((m,i)=>`${i+1}. ${String(m.firstName||'User').slice(0,32)} — ${m.points}`).join('\n'):'—';
        const today=new Date().toISOString().slice(0,10);
        const todayMessages=group?.activityDay===today?group.dailyMessagesCount||0:0;
        body=t(language,'statsGroup',total,group?.messagesCount||0,todayMessages,leaders,riddleLeaders);
        keyboard={inline_keyboard:[[{text:t(language,'adminBack'),callback_data:`adminmenu:${groupId}:home`}]]};
      } else if (section === 'games') {
        const savedGame=await db.select().from(groupGames).where(eq(groupGames.chatId,groupId)).get();
        let hasActiveGame=false;
        try { const game=JSON.parse(savedGame?.state || 'null'); hasActiveGame=game?.status==='active' && ['detective','roles','survival','teams'].includes(game.kind); } catch { hasActiveGame=false; }
        body=t(language,'gamesInfo'); keyboard=adminGamesKeyboard(groupId,language,hasActiveGame);
      } else if (section === 'moderation' || section === 'automation') {
        body=adminSettingsText(language,settings,section);
        keyboard=adminSettingsKeyboard(groupId,language,settings,section);
      } else if (section === 'warnings') {
        body=`${t(language,'adminWarnings')}\n\n${t(language,'warnUsage')}\n${t(language,'warningsUsage')}\n${t(language,'resetWarningsUsage')}\n${t(language,'deleteUsage')}\n${t(language,'muteUsage')}\n\n${language==='ru'?'Ручные предупреждения сохраняются до сброса и не запускают автоблокировку. При включённой настройке 3 автоматических предупреждения за 24 часа приводят к ограничению на 10 минут. Боту нужны права администратора на удаление сообщений и ограничение участников.':language==='en'?'Manual warnings are counted until reset and do not trigger auto-mute. When enabled, 3 automatic spam warnings within 24 hours trigger a 10-minute restriction. The bot needs administrator rights to delete messages and restrict members.':'Qo‘lda berilgan ogohlantirishlar bekor qilinmaguncha hisobda turadi va avto-cheklashni ishga tushirmaydi. Avto-jazolash yoqilganda 24 soat ichida 3 ta avtomatik spam ogohlantirishi 10 daqiqalik cheklovga olib keladi. Botda xabar o‘chirish va a’zolarni cheklash admin huquqlari bo‘lishi kerak.'}`;
        keyboard={inline_keyboard:[[{text:t(language,'adminBack'),callback_data:`adminmenu:${groupId}:home`}]]};
      } else {
        body=t(language,'adminPrivatePanel',String(groupId)); keyboard=adminHomeKeyboard(groupId,language);
      }
      await api.editMessageText({ chat_id: chatId, message_id: query.message.message_id, text: body, reply_markup: keyboard });
      await api.answerCallbackQuery({ callback_query_id: query.id });
    } catch {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'settingsAdminOnly'), show_alert: true });
    }
    return;
  }

  const menuMatch = /^menu:(home|settings|controls|moderation|warnings|automation|games|community|stats|hidden|help)$/.exec(query.data || '');
  if (menuMatch) {
    if (!groupContext) {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'groupOnly'), show_alert: true });
      return;
    }
    // Group admin controls are never rendered into a shared group message.
    if (['settings', 'controls', 'moderation', 'warnings', 'automation', 'games', 'stats'].includes(menuMatch[1])) {
      try {
        const member = await api.getChatMember({ chat_id: chatId, user_id: query.from.id });
        if (!isGroupAdministrator(member)) {
          await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'settingsAdminOnly'), show_alert: true });
          return;
        }
        await api.sendMessage({
          chat_id: query.from.id,
          text: t(language, 'adminPrivatePanel', query.message.chat.title || String(chatId)),
          reply_markup: { inline_keyboard: [
            [{ text: t(language, 'adminModeration'), callback_data: `adminmenu:${chatId}:moderation` }],
            [{ text: t(language, 'adminAutomation'), callback_data: `adminmenu:${chatId}:automation` }],
            [{ text: t(language, 'menuGames'), callback_data: `adminmenu:${chatId}:games` }],
             [{ text: t(language, 'menuStats'), callback_data: `adminmenu:${chatId}:stats` }],
             [{ text: t(language, 'adminWarnings'), callback_data: `adminmenu:${chatId}:warnings` }],
             [{ text: t(language, 'adminCalloutAll'), callback_data: `adminmenu:${chatId}:callall` }],
             [{ text: t(language, 'adminCalloutActive'), callback_data: `adminmenu:${chatId}:callactive` }],
          ] },
        });
        await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'adminPanelSent') });
        return;
      } catch {
        await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'adminOpenPrivateFirst'), show_alert: true });
        return;
      }
    }
    try { await showMenu(query, menuMatch[1], language, chatId); }
    catch { await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'eventsUpdateError'), show_alert: true }); }
    return;
  }

  const settingMatch = /^setting:(moderation|events|autoEvents|autoMute|antiLinks|antiMentions)$/.exec(query.data || '');
  if (settingMatch) {
    await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'adminUseGroupadmin'), show_alert: true });
    return;
  }

  const storyStart = /^story:start:(detective|roles|survival|teams)$/.exec(query.data || '');
  const storyVote = /^story:vote:(detective|roles|survival|teams):([0-2])$/.exec(query.data || '');
  const storyResolve = /^story:resolve:(detective|roles|survival|teams)$/.exec(query.data || '');
  if (storyStart || storyResolve) {
    await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'adminUseGroupadmin'), show_alert: true });
    return;
  }
  if (storyVote) {
    if (!groupContext) {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'groupOnly'), show_alert: true });
      return;
    }
    try {
      const kind = (storyStart || storyVote || storyResolve)[1];
      let state;
      if (storyStart) {
        if (!await callbackRequesterIsAdmin(chatId, query.from.id)) {
          await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'groupAdminOnly'), show_alert: true });
          return;
        }
        state = startGroupGame(language, kind);
        state.messageId = query.message.message_id;
        state.startedBy = query.from.id;
        state.startedAt = Math.floor(Date.now() / 1000);
      } else {
        if (storyResolve && !await callbackRequesterIsAdmin(chatId, query.from.id)) {
          await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'groupAdminOnly'), show_alert: true });
          return;
        }
        const saved = await db.select().from(groupGames).where(eq(groupGames.chatId, chatId)).get();
        state = saved ? JSON.parse(saved.state) : null;
        if (!state || state.kind !== kind || (state.messageId && state.messageId !== query.message.message_id)) {
          await api.answerCallbackQuery({ callback_query_id: query.id, text: language === 'ru' ? 'Эта игра уже завершена или заменена.' : language === 'en' ? 'This game has ended or been replaced.' : 'Bu o‘yin tugagan yoki yangisiga almashtirilgan.', show_alert: true });
          return;
        }
        if (storyVote) {
          const voted = castGroupGameVote(state, query.from.id, Number(storyVote[2]));
          if (!voted) {
            await api.answerCallbackQuery({ callback_query_id: query.id, text: language === 'ru' ? 'Игра уже завершена.' : language === 'en' ? 'This game has already ended.' : 'Bu o‘yin yakunlangan.', show_alert: true });
            return;
          }
          state = voted;
        } else {
          state = resolveGroupGameStage(state);
          if (!state) {
            await api.answerCallbackQuery({ callback_query_id: query.id, text: language === 'ru' ? 'Нужно минимум два участника.' : language === 'en' ? 'At least two players are required.' : 'Kamida ikki ishtirokchi ovoz berishi kerak.', show_alert: true });
            return;
          }
        }
      }
      await db.insert(groupGames).values({
        chatId, state: JSON.stringify(state), updatedAt: Math.floor(Date.now() / 1000),
      }).onConflictDoUpdate({
        target: groupGames.chatId,
        set: { state: JSON.stringify(state), updatedAt: Math.floor(Date.now() / 1000) },
      }).run();
      const view = renderGroupGame(language, state);
      await api.editMessageText({
        chat_id: chatId, message_id: query.message.message_id,
        text: view.text,
        reply_markup: { inline_keyboard: view.keyboard },
      });
      await api.answerCallbackQuery({ callback_query_id: query.id, text: storyVote ? (language === 'ru' ? 'Голос учтён.' : language === 'en' ? 'Vote counted.' : 'Ovozingiz qabul qilindi.') : '' });
    } catch {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'eventsUpdateError'), show_alert: true });
    }
    return;
  }

  const gameMatch = /^game:(quiz|poll|riddle|debate|challenge|joke|chain)$/.exec(query.data || '');
  if (gameMatch) {
    await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'adminUseGroupadmin'), show_alert: true });
    return;
  }

  const match = /^lang:(uz|ru|en)$/.exec(query.data || '');
  if (!match || !query.from?.id) {
    await api.answerCallbackQuery({ callback_query_id: query.id });
    return;
  }
  const selected = languageOf(match[1]);
  const person = query.from;
  await db.insert(users).values({
    tgId: person.id, firstName: person.first_name || '',
    username: person.username || null, language: selected, messagesCount: 0,
  }).onConflictDoUpdate({
    target: users.tgId,
    set: { firstName: person.first_name || '', username: person.username || null, language: selected, lastSeenAt: new Date() },
  }).run();
  if (query.message?.chat?.type === 'private') {
    try { await syncChatCommands(api, query.message.chat.id, selected); } catch { /* The selected language remains saved. */ }
  }
  await api.answerCallbackQuery({ callback_query_id: query.id, text: t(selected, 'langSet') + selected });
}
