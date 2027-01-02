import { api, db } from 'sdk';
import { users, groupSettings, groupMembers, chats, groupWordChains, groupGames } from '../schema.js';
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
    [{ text: t(lang, 'menuSettings'), callback_data: 'menu:settings' }, { text: t(lang, 'menuGames'), callback_data: 'menu:games' }],
    [{ text: t(lang, 'menuCommunity'), callback_data: 'menu:community' }, { text: t(lang, 'menuStats'), callback_data: 'menu:stats' }],
    [{ text: t(lang, 'menuHidden'), callback_data: 'menu:hidden' }, { text: t(lang, 'menuHelp'), callback_data: 'menu:help' }],
  ] };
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
  const language = languageOf((groupContext
    ? (await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get())?.language
    : (await db.select().from(users).where(eq(users.tgId, query.from?.id)).get())?.language) || query.from?.language_code?.slice(0, 2));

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

  const adminMenuMatch = /^adminmenu:(-?\\d+):(home|moderation|automation|warnings|toggle:autoEvents|toggle:moderation|toggle:autoMute)$/.exec(query.data || '');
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
      if (section.startsWith('toggle:')) {
        const field = section === 'toggle:autoEvents' ? 'autoEventsEnabled'
          : section === 'toggle:moderation' ? 'moderationEnabled' : 'autoMuteEnabled';
        const current = settings[field] === 1 || (field !== 'autoMuteEnabled' && settings[field] !== 0);
        await db.update(groupSettings).set({ [field]: current ? 0 : 1, updatedAt: new Date() })
          .where(eq(groupSettings.chatId, groupId)).run();
        const updated = await settingsFor(groupId);
        body = t(language, 'adminPrivatePanel', String(groupId));
        keyboard = { inline_keyboard: [
          [{ text: `${t(language, 'adminModeration')}: ${updated.moderationEnabled !== 0 ? t(language, 'enabled') : t(language, 'disabled')}`, callback_data: `adminmenu:${groupId}:toggle:moderation` }],
          [{ text: `${t(language, 'adminAutomation')}: ${updated.autoEventsEnabled !== 0 ? t(language, 'enabled') : t(language, 'disabled')}`, callback_data: `adminmenu:${groupId}:toggle:autoEvents` }],
          [{ text: `${t(language, 'toggleAutoMute')}: ${updated.autoMuteEnabled === 1 ? t(language, 'enabled') : t(language, 'disabled')}`, callback_data: `adminmenu:${groupId}:toggle:autoMute` }],
          [{ text: t(language, 'adminWarnings'), callback_data: `adminmenu:${groupId}:warnings` }],
        ] };
      } else if (section === 'moderation' || section === 'automation') {
        body = section === 'moderation' ? t(language, 'adminModeration') : t(language, 'adminAutomation');
        keyboard = { inline_keyboard: [
          [{ text: `${t(language, 'adminModeration')}: ${settings.moderationEnabled !== 0 ? t(language, 'enabled') : t(language, 'disabled')}`, callback_data: `adminmenu:${groupId}:toggle:moderation` }],
          [{ text: `${t(language, 'adminAutomation')}: ${settings.autoEventsEnabled !== 0 ? t(language, 'enabled') : t(language, 'disabled')}`, callback_data: `adminmenu:${groupId}:toggle:autoEvents` }],
          [{ text: `${t(language, 'toggleAutoMute')}: ${settings.autoMuteEnabled === 1 ? t(language, 'enabled') : t(language, 'disabled')}`, callback_data: `adminmenu:${groupId}:toggle:autoMute` }],
          [{ text: t(language, 'adminBack'), callback_data: `adminmenu:${groupId}:home` }],
        ] };
      } else if (section === 'warnings') {
        body = t(language, 'adminWarnings') + '\\n' + t(language, 'warnUsage') + '\\n' + t(language, 'deleteUsage') + '\\n' + t(language, 'muteUsage');
        keyboard = { inline_keyboard: [[{ text: t(language, 'adminBack'), callback_data: `adminmenu:${groupId}:home` }]] };
      } else {
        body = t(language, 'adminPrivatePanel', String(groupId));
        keyboard = { inline_keyboard: [
          [{ text: t(language, 'adminModeration'), callback_data: `adminmenu:${groupId}:moderation` }],
          [{ text: t(language, 'adminAutomation'), callback_data: `adminmenu:${groupId}:automation` }],
          [{ text: t(language, 'adminWarnings'), callback_data: `adminmenu:${groupId}:warnings` }],
        ] };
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
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'privateOnly'), show_alert: true });
      return;
    }
    // Group admin controls are never rendered into a shared group message.
    if (['settings', 'controls', 'moderation', 'warnings', 'automation'].includes(menuMatch[1])) {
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
            [{ text: t(language, 'adminWarnings'), callback_data: `adminmenu:${chatId}:warnings` }],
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
    if (!groupContext) {
      await api.answerCallbackQuery({ callback_query_id: query.id });
      return;
    }
    try {
      const member = await api.getChatMember({ chat_id: chatId, user_id: query.from.id });
      if (!isGroupAdministrator(member)) {
        await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'settingsAdminOnly'), show_alert: true });
        return;
      }
      const s = await settingsFor(chatId);
      const columns = {
        moderation: ['moderationEnabled', s.moderationEnabled !== 0],
        events: ['autoEventsEnabled', s.autoEventsEnabled !== 0],
        autoEvents: ['autoEventsEnabled', s.autoEventsEnabled !== 0],
        autoMute: ['autoMuteEnabled', s.autoMuteEnabled === 1],
        antiLinks: ['antiLinksEnabled', s.antiLinksEnabled === 1],
        antiMentions: ['antiMentionsEnabled', s.antiMentionsEnabled === 1],
      };
      const [column, current] = columns[settingMatch[1]];
      await db.update(groupSettings).set({ [column]: current ? 0 : 1, updatedAt: new Date() })
        .where(eq(groupSettings.chatId, chatId)).run();
      const updated = await settingsFor(chatId);
      await api.editMessageText({
        chat_id: chatId, message_id: query.message.message_id,
        text: ['events', 'autoEvents'].includes(settingMatch[1]) ? t(language, 'toggleEvents') : t(language, 'settingsTitle'),
        reply_markup: ['events', 'autoEvents'].includes(settingMatch[1])
          ? automationKeyboard(language, updated)
          : settingsKeyboard(language, updated),
      });
      await api.answerCallbackQuery({ callback_query_id: query.id });
    } catch {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'eventsUpdateError'), show_alert: true });
    }
    return;
  }

  const storyStart = /^story:start:(detective|roles|survival|teams)$/.exec(query.data || '');
  const storyVote = /^story:vote:(detective|roles|survival|teams):([0-2])$/.exec(query.data || '');
  const storyResolve = /^story:resolve:(detective|roles|survival|teams)$/.exec(query.data || '');
  if (storyStart || storyVote || storyResolve) {
    if (!groupContext) {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'privateOnly'), show_alert: true });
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
          state = castGroupGameVote(state, query.from.id, Number(storyVote[2]));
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
    if (!groupContext) {
      await api.answerCallbackQuery({ callback_query_id: query.id });
      return;
    }
    if (!await callbackRequesterIsAdmin(chatId, query.from.id)) {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'groupAdminOnly'), show_alert: true });
      return;
    }
    const seed = Math.floor(Date.now() / 86400000);
    try {
      const kind = gameMatch[1];
      if (kind === 'quiz') {
        const q = quizQuestion(language, seed);
        await api.sendPoll({ chat_id: chatId, question: q.question, options: q.options.map((option) => ({ text: option })), type: 'quiz', correct_option_id: q.correct, explanation: q.explanation, is_anonymous: true });
      } else if (kind === 'poll') {
        const p = dailyGroupPrompt(language, seed);
        await api.sendPoll({ chat_id: chatId, question: p.question, options: p.options, is_anonymous: false, allows_multiple_answers: false });
      } else if (kind === 'riddle') {
        await api.sendMessage({ chat_id: chatId, text: `🧩 ${dailyRiddle(language, seed).question}` });
      } else if (kind === 'debate') {
        const d = dailyDebate(language, seed);
        await api.sendMessage({ chat_id: chatId, text: t(language, 'debatePrompt', d.topic, d.left, d.right) });
      } else if (kind === 'challenge') {
        const challenge = dailyGroupChallenge(language, seed);
        await api.sendMessage({ chat_id: chatId, text: challenge.intro });
        await api.sendPoll({ chat_id: chatId, question: challenge.question, options: challenge.options, is_anonymous: false, allows_multiple_answers: false, open_period: 300 });
      } else if (kind === 'joke') {
        await api.sendMessage({ chat_id: chatId, text: `😄 ${dailyJoke(language, seed)}` });
      } else if (kind === 'chain') {
        const word = dailyStartWord(language, seed);
        const now = Math.floor(Date.now() / 1000);
        await db.insert(groupWordChains).values({
          chatId, currentWord: word, usedWords: JSON.stringify([word]),
          lastUserId: query.from.id, promptMessageId: 0, turnCount: 0, updatedAt: now,
        }).onConflictDoUpdate({
          target: groupWordChains.chatId,
          set: { currentWord: word, usedWords: JSON.stringify([word]), lastUserId: query.from.id, promptMessageId: 0, turnCount: 0, updatedAt: now },
        }).run();
        const sent = await api.sendMessage({ chat_id: chatId, text: t(language, 'wordChainStarted', word, requiredFirstLetter(word, language)) });
        await db.update(groupWordChains).set({ promptMessageId: sent?.message_id || sent?.result?.message_id || 0 })
          .where(eq(groupWordChains.chatId, chatId)).run();
      }
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'gameStarted') });
    } catch {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, 'eventsUpdateError'), show_alert: true });
    }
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
