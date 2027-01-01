import { api, db } from 'sdk';
import { sql, eq, or } from 'sdk/db';
import { users, chats, groupMembers, groupRateLimits, groupSettings, riddleScores, groupWordChains } from '../schema.js';
import { OWNER_USER_ID, BOT_USERNAME } from '../lib/config.js';
import { addressedReply } from '../lib/groupConversation.js';
import { languageOf, t } from '../lib/i18n.js';
import { groupPulse } from '../lib/groupPulse.js';
import { quizQuestion } from '../lib/quiz.js';
import { dailyGroupPrompt } from '../lib/groupPrompt.js';
import { dailyGroupChallenge } from '../lib/groupChallenge.js';
import { dailyDebate } from '../lib/debate.js';
import { addWordToHistory, dailyStartWord, hasWordBeenUsed, requiredFirstLetter, validateNextWord } from '../lib/wordChain.js';
import { dailyRiddle, isRiddleAnswer } from '../lib/riddle.js';
import { shouldAwardRiddlePoint } from '../lib/riddleScore.js';
import { dailyJoke } from '../lib/jokes.js';
import { formatGroupActivity } from '../lib/groupActivity.js';
import { inspectSpam } from '../lib/spamGuard.js';
import { isModerationEnabled, isGroupAdministrator } from '../lib/moderation.js';

function commandOf(text = '') {
  const first = text.trim().split(/\s+/, 1)[0] || '';
  return first.split('@')[0].toLowerCase();
}

async function reply(chatId, text, replyToMessageId, replyMarkup) {
  await api.sendMessage({
    chat_id: chatId,
    text,
    ...(replyToMessageId ? { reply_to_message_id: replyToMessageId, allow_sending_without_reply: true } : {}),
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  });
}


async function requesterIsChatAdmin(chatId, userId) {
  try {
    const member = await api.getChatMember({ chat_id: chatId, user_id: userId });
    return isGroupAdministrator(member);
  } catch {
    // Fail closed if Telegram cannot verify the member's status.
    return false;
  }
}

async function moderationEnabled(chatId) {
  const settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get();
  return isModerationEnabled(settings);
}

async function welcomeNewMembers(message) {
  const members = (message.new_chat_members || []).filter((member) => !member.is_bot);
  if (!members.length) return;

  const byLanguage = new Map();
  for (const member of members) {
    const lang = languageOf(member.language_code?.slice(0, 2));
    const safeName = (member.first_name || 'do‘st').replace(/[\r\n]+/g, ' ').slice(0, 40);
    const names = byLanguage.get(lang) || [];
    names.push(safeName);
    byLanguage.set(lang, names);
  }

  for (const [lang, names] of byLanguage) {
    await reply(message.chat.id, t(lang, 'welcome', names.slice(0, 5).join(', ')));
  }
}

export default async function (message) {
  if (!message?.chat || !message?.from || message.from.is_bot) return;

  const chat = message.chat;
  const sender = message.from;
  const text = typeof message.text === 'string' ? message.text : '';
  const command = commandOf(text);
  const isPrivate = chat.type === 'private';
  const activityDay = new Date().toISOString().slice(0, 10);

  // Persist counters and minimal metadata only; never store message text.
  await db.insert(users).values({
    tgId: sender.id,
    firstName: sender.first_name || '',
    username: sender.username || null,
    language: languageOf(sender.language_code?.slice(0, 2)),
    messagesCount: 1,
  }).onConflictDoUpdate({
    target: users.tgId,
    set: {
      firstName: sender.first_name || '',
      username: sender.username || null,
      messagesCount: sql`${users.messagesCount} + 1`,
      lastSeenAt: new Date(),
    },
  }).run();

  await db.insert(chats).values({
    chatId: chat.id,
    type: chat.type,
    title: chat.title || chat.first_name || '',
    messagesCount: 1,
    dailyMessagesCount: 1,
    activityDay,
  }).onConflictDoUpdate({
    target: chats.chatId,
    set: {
      type: chat.type,
      title: chat.title || chat.first_name || '',
      messagesCount: sql`${chats.messagesCount} + 1`,
      dailyMessagesCount: sql`CASE WHEN ${chats.activityDay} = ${activityDay} THEN ${chats.dailyMessagesCount} + 1 ELSE 1 END`,
      activityDay,
      lastSeenAt: new Date(),
    },
  }).run();

  if (Array.isArray(message.new_chat_members) && message.new_chat_members.length) {
    await welcomeNewMembers(message);
  }

  if (!isPrivate) {
    const memberKey = `${chat.id}:${sender.id}`;
    await db.insert(groupMembers).values({
      key: memberKey,
      chatId: chat.id,
      userId: sender.id,
      firstName: (sender.first_name || 'User').slice(0, 40),
      messagesCount: 1,
      lastSeenAt: new Date(),
    }).onConflictDoUpdate({
      target: groupMembers.key,
      set: {
        firstName: (sender.first_name || 'User').slice(0, 40),
        messagesCount: sql`${groupMembers.messagesCount} + 1`,
        lastSeenAt: new Date(),
      },
    }).run();
  }

  if (!isPrivate && ['/modstatus', '/modon', '/modoff'].includes(command)) {
    const lang = languageOf(sender.language_code?.slice(0, 2));
    if (!await requesterIsChatAdmin(chat.id, sender.id)) {
      return reply(chat.id, t(lang, 'modAdminOnly'), message.message_id);
    }
    if (command === '/modstatus') {
      const enabled = await moderationEnabled(chat.id);
      return reply(chat.id, t(lang, enabled ? 'modEnabled' : 'modDisabled'), message.message_id);
    }
    const enabled = command === '/modon';
    await db.insert(groupSettings).values({ chatId: chat.id, moderationEnabled: enabled ? 1 : 0, updatedAt: new Date() })
      .onConflictDoUpdate({ target: groupSettings.chatId, set: { moderationEnabled: enabled ? 1 : 0, updatedAt: new Date() } }).run();
    return reply(chat.id, t(lang, enabled ? 'modTurnedOn' : 'modTurnedOff'), message.message_id);
  }

  if (!isPrivate && text && await moderationEnabled(chat.id)) {
    const now = Math.floor(Date.now() / 1000);
    const rateKey = `${chat.id}:${sender.id}`;
    const previous = await db.select().from(groupRateLimits).where(eq(groupRateLimits.key, rateKey)).get();
    const sameWindow = previous && now - previous.windowStartedAt < 10;
    const windowStartedAt = sameWindow ? previous.windowStartedAt : now;
    const messageCount = sameWindow ? previous.messageCount + 1 : 1;
    const shouldWarn = messageCount >= 8 && (!previous || now - previous.lastWarningAt >= 30);
    if (previous) {
      await db.update(groupRateLimits).set({
        windowStartedAt,
        messageCount,
        lastWarningAt: shouldWarn ? now : previous.lastWarningAt,
      }).where(eq(groupRateLimits.key, rateKey)).run();
    } else {
      await db.insert(groupRateLimits).values({
        key: rateKey,
        windowStartedAt,
        messageCount,
        lastWarningAt: 0,
      }).run();
    }
    if (shouldWarn) {
      await db.update(groupRateLimits).set({ lastWarningAt: now })
        .where(eq(groupRateLimits.key, rateKey)).run();
      try { await api.deleteMessage({ chat_id: chat.id, message_id: message.message_id }); } catch { /* Bot may lack delete permission. */ }
      await reply(chat.id, t(languageOf(sender.language_code?.slice(0, 2)), 'rateWarning'));
      return;
    }

    const spamCheck = inspectSpam(text);
    if (spamCheck.suspicious) {
      try { await api.deleteMessage({ chat_id: chat.id, message_id: message.message_id }); } catch { /* Bot may lack delete permission. */ }
      return reply(chat.id, t(languageOf(sender.language_code?.slice(0, 2)), 'spamWarning'));
    }
  }

  if (!isPrivate && text && BOT_USERNAME && message.reply_to_message?.from?.is_bot === true
    && message.reply_to_message?.from?.username?.toLowerCase() === BOT_USERNAME.toLowerCase()
    && message.reply_to_message?.text?.startsWith('🧩 ')) {
    const today = Math.floor(Date.now() / 86400000);
    const matchedRiddle = ['uz', 'ru', 'en'].map((language) => dailyRiddle(language, today))
      .find((item) => message.reply_to_message.text === `🧩 ${item.question}`);
    if (matchedRiddle) {
      const lang = languageOf(sender.language_code?.slice(0, 2));
      if (isRiddleAnswer(text, matchedRiddle)) {
        const day = new Date(today * 86400000).toISOString().slice(0, 10);
        const scoreKey = `${chat.id}:${sender.id}`;
        const previousScore = await db.select().from(riddleScores).where(eq(riddleScores.key, scoreKey)).get();
        if (!shouldAwardRiddlePoint(previousScore, day)) {
          return reply(chat.id, t(lang, 'riddleAlreadyScored'), message.message_id);
        }
        if (previousScore) {
          await db.update(riddleScores).set({
            firstName: (sender.first_name || 'User').slice(0, 40),
            points: previousScore.points + 1,
            solvedCount: previousScore.solvedCount + 1,
            lastSolvedDay: day,
          }).where(eq(riddleScores.key, scoreKey)).run();
        } else {
          await db.insert(riddleScores).values({
            key: scoreKey,
            chatId: chat.id,
            userId: sender.id,
            firstName: (sender.first_name || 'User').slice(0, 40),
            points: 1,
            solvedCount: 1,
            lastSolvedDay: day,
          }).run();
        }
        return reply(chat.id, t(lang, 'riddleCorrect', matchedRiddle.displayAnswer), message.message_id);
      }
      return reply(chat.id, t(lang, 'riddleTryAgain'), message.message_id);
    }
  }

  if (!isPrivate && text && BOT_USERNAME) {
    const response = addressedReply({
      text,
      language: languageOf(sender.language_code?.slice(0, 2)),
      botUsername: BOT_USERNAME,
      replyToBot: message.reply_to_message?.from?.is_bot === true
        && message.reply_to_message?.from?.username?.toLowerCase() === BOT_USERNAME.toLowerCase(),
      mentionEntities: message.entities || [],
      firstName: (sender.first_name || 'do‘st').replace(/[\r\n]+/g, ' ').slice(0, 40),
    });
    if (response) return reply(chat.id, response, message.message_id);
  }

  if (!isPrivate && text && !text.startsWith('/')) {
    const game = await db.select().from(groupWordChains).where(eq(groupWordChains.chatId, chat.id)).get();
    if (game) {
      const lang = languageOf(sender.language_code?.slice(0, 2));
      if (!game.currentWord) return reply(chat.id, t(lang, 'wordChainNoGame'), message.message_id);
      const now = Math.floor(Date.now() / 1000);
      if (now - game.updatedAt > 600) {
        await db.update(groupWordChains).set({ currentWord: '', usedWords: '[]', updatedAt: 0 }).where(eq(groupWordChains.chatId, chat.id)).run();
        return reply(chat.id, t(lang, 'wordChainExpired'), message.message_id);
      }
      if (sender.id === game.lastUserId) {
        return reply(chat.id, t(lang, 'wordChainOtherPlayer'), message.message_id);
      }
      const move = validateNextWord(game.currentWord, text);
      if (!move.word) return reply(chat.id, t(lang, 'wordChainOneWord'), message.message_id);
      if (!move.valid) return reply(chat.id, t(lang, 'wordChainWrong', move.required), message.message_id);
      let usedWords = [];
      try { usedWords = JSON.parse(game.usedWords || '[]'); } catch { usedWords = []; }
      if (hasWordBeenUsed(usedWords, move.word)) return reply(chat.id, t(lang, 'wordChainRepeated'), message.message_id);
      const nextLetter = requiredFirstLetter(move.word);
      const turns = game.turnCount + 1;
      await db.update(groupWordChains).set({
        currentWord: move.word,
        usedWords: JSON.stringify(addWordToHistory(usedWords, move.word)),
        lastUserId: sender.id,
        turnCount: turns,
        updatedAt: now,
      }).where(eq(groupWordChains.chatId, chat.id)).run();
      const safeName = (sender.first_name || 'User').replace(/[\r\n]+/g, ' ').slice(0, 40);
      return reply(chat.id, t(lang, 'wordChainMove', safeName, move.word, nextLetter, turns), message.message_id);
    }
  }

  if (!text.startsWith('/')) return;
  const user = await db.select().from(users).where(eq(users.tgId, sender.id)).get();
  const lang = languageOf(user?.language);

  if (command === '/start') return reply(chat.id, t(lang, 'start'), message.message_id, {
    inline_keyboard: [[
      { text: '🇺🇿 O‘zbekcha', callback_data: 'lang:uz' },
      { text: '🇷🇺 Русский', callback_data: 'lang:ru' },
      { text: '🇬🇧 English', callback_data: 'lang:en' },
    ]],
  });
  if (command === '/help') return reply(chat.id, t(lang, 'help'), message.message_id);

  if (command === '/profile') {
    if (!isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    return reply(chat.id, t(lang, 'profile', user), message.message_id);
  }

  if (command === '/lang') {
    if (!isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const requested = text.trim().split(/\s+/)[1]?.toLowerCase();
    if (!['uz', 'ru', 'en'].includes(requested)) return reply(chat.id, t(lang, 'badLang'));
    await db.update(users).set({ language: requested }).where(eq(users.tgId, sender.id)).run();
    return reply(chat.id, t(requested, 'langSet') + requested);
  }

  if (command === '/zanjir') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const startWord = dailyStartWord(lang, Math.floor(Date.now() / 86400000));
    const now = Math.floor(Date.now() / 1000);
    await db.insert(groupWordChains).values({
      chatId: chat.id,
      currentWord: startWord,
      usedWords: JSON.stringify([startWord]),
      lastUserId: sender.id,
      turnCount: 0,
      updatedAt: now,
    }).onConflictDoUpdate({
      target: groupWordChains.chatId,
      set: { currentWord: startWord, usedWords: JSON.stringify([startWord]), lastUserId: sender.id, turnCount: 0, updatedAt: now },
    }).run();
    return reply(chat.id, t(lang, 'wordChainStarted', startWord, requiredFirstLetter(startWord)), message.message_id);
  }

  if (command === '/zanjirstop') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const game = await db.select().from(groupWordChains).where(eq(groupWordChains.chatId, chat.id)).get();
    if (!game) return reply(chat.id, t(lang, 'wordChainNoGame'), message.message_id);
    await db.update(groupWordChains).set({ currentWord: '', usedWords: '[]', updatedAt: 0 }).where(eq(groupWordChains.chatId, chat.id)).run();
    return reply(chat.id, t(lang, 'wordChainStopped'), message.message_id);
  }

  if (command === '/hazil') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    return reply(chat.id, `😄 ${dailyJoke(lang, Math.floor(Date.now() / 86400000))}`, message.message_id);
  }

  if (command === '/topishmoq') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const riddle = dailyRiddle(lang, Math.floor(Date.now() / 86400000));
    return reply(chat.id, `🧩 ${riddle.question}`, message.message_id);
  }

  if (command === '/faollar') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const members = await db.select().from(groupMembers)
      .where(eq(groupMembers.chatId, chat.id))
      .orderBy(sql`${groupMembers.messagesCount} DESC, ${groupMembers.lastSeenAt} DESC`)
      .limit(10).all();
    if (!members.length) return reply(chat.id, t(lang, 'activityNoMembers'), message.message_id);
    return reply(chat.id, t(lang, 'activityLeaderboard', formatGroupActivity(members)), message.message_id);
  }

  if (command === '/reyting') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const scores = await db.select().from(riddleScores)
      .where(eq(riddleScores.chatId, chat.id))
      .orderBy(sql`${riddleScores.points} DESC, ${riddleScores.solvedCount} DESC`)
      .limit(10).all();
    if (!scores.length) return reply(chat.id, t(lang, 'riddleNoScores'), message.message_id);
    const lines = scores.map((entry, index) => `${index + 1}. ${entry.firstName}: ${entry.points}`);
    return reply(chat.id, t(lang, 'riddleLeaderboard', lines.join('\n')), message.message_id);
  }

  if (command === '/bahs') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const debate = dailyDebate(lang, Math.floor(Date.now() / 86400000));
    return reply(chat.id, t(lang, 'debatePrompt', debate.topic, debate.left, debate.right), message.message_id);
  }

  if (command === '/jamoa') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const challenge = dailyGroupChallenge(lang, Math.floor(Date.now() / 86400000));
    await reply(chat.id, challenge.intro, message.message_id);
    return api.sendPoll({
      chat_id: chat.id,
      question: challenge.question,
      options: challenge.options,
      is_anonymous: false,
      allows_multiple_answers: false,
      open_period: 300,
    });
  }

  if (command === '/savol') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const prompt = dailyGroupPrompt(lang, Math.floor(Date.now() / 86400000));
    return api.sendPoll({
      chat_id: chat.id,
      question: prompt.question,
      options: prompt.options,
      is_anonymous: false,
      allows_multiple_answers: false,
    });
  }

  if (command === '/quiz') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    const quiz = quizQuestion(lang, Math.floor(Date.now() / 86400000));
    return api.sendPoll({
      chat_id: chat.id,
      question: quiz.question,
      options: quiz.options.map((option) => ({ text: option })),
      type: 'quiz',
      correct_option_id: quiz.correct,
      explanation: quiz.explanation,
      is_anonymous: true,
    });
  }

  if (command === '/pulse') {
    if (isPrivate) return reply(chat.id, 'Bu buyruq guruh ichida ishlaydi.');
    const group = await db.select().from(chats).where(eq(chats.chatId, chat.id)).get();
    const count = group?.activityDay === activityDay ? group.dailyMessagesCount || 0 : 0;
    return reply(chat.id, groupPulse(lang, count), message.message_id);
  }

  if (command === '/rules') {
    if (isPrivate) return reply(chat.id, t(lang, 'privateOnly'));
    return reply(chat.id, t(lang, 'rules'), message.message_id);
  }

  if (command === '/admin') {
    if (!isPrivate || OWNER_USER_ID === 0 || sender.id !== OWNER_USER_ID) {
      return reply(chat.id, t(lang, 'adminOnly'));
    }
    const nowSeconds = Math.floor(Date.now() / 1000);
    const sevenDaysAgo = nowSeconds - 7 * 24 * 60 * 60;
    const thirtyDaysAgo = nowSeconds - 30 * 24 * 60 * 60;
    const groupFilter = or(eq(chats.type, 'group'), eq(chats.type, 'supergroup'));
    const stats = {
      users: await db.$count(users),
      groups: await db.$count(chats, groupFilter),
      messages: (await db.select({ total: sql`coalesce(sum(${chats.messagesCount}), 0)` }).from(chats).where(groupFilter).get())?.total || 0,
      active7d: await db.$count(users, sql`${users.lastSeenAt} >= ${sevenDaysAgo}`),
      inactive30d: await db.$count(users, sql`${users.lastSeenAt} < ${thirtyDaysAgo}`),
      uz: await db.$count(users, eq(users.language, 'uz')),
      ru: await db.$count(users, eq(users.language, 'ru')),
      en: await db.$count(users, eq(users.language, 'en')),
    };
    return reply(chat.id, t(lang, 'stats', stats));
  }
}
