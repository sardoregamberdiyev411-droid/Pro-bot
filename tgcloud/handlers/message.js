import { api, db } from 'sdk';
import { sql, eq, or } from 'sdk/db';
import { users, chats, groupMembers, groupRateLimits, groupSettings, groupWarnings, groupWordChains, groupGames, riddleScores } from '../schema.js';
import { OWNER_USER_ID, BOT_USERNAME } from '../lib/config.js';
import { addressedReply } from '../lib/groupConversation.js';
import { languageOf, t } from '../lib/i18n.js';
import { normalizeCommand } from '../lib/localizedCommands.js';
import { syncChatCommands } from '../lib/commandMenu.js';
import { quizQuestion } from '../lib/quiz.js';
import { dailyGroupPrompt } from '../lib/groupPrompt.js';
import { dailyGroupChallenge } from '../lib/groupChallenge.js';
import { dailyDebate } from '../lib/debate.js';
import { addWordToHistory, dailyStartWord, hasWordBeenUsed, isExpectedWordChainReply, requiredFirstLetter, validateNextWord } from '../lib/wordChain.js';
import { dailyRiddle, isRiddleAnswer } from '../lib/riddle.js';
import { shouldAwardRiddlePoint } from '../lib/riddleScore.js';
import { dailyJoke } from '../lib/jokes.js';
import { inspectSpam } from '../lib/spamGuard.js';
import { callGroupMembers } from '../lib/groupCall.js';
import { isModerationEnabled, isGroupAdministrator, AUTO_MUTE_THRESHOLD, AUTO_MUTE_DURATION_SECONDS, nextAutomaticWarningCount, shouldApplyAutomaticMute } from '../lib/moderation.js';

function commandOf(text = '') {
  const first = text.trim().split(/\s+/, 1)[0] || '';
  return first.split('@')[0].toLowerCase();
}

async function reply(chatId, text, replyToMessageId, replyMarkup) {
  return await api.sendMessage({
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
  const moderationText = text || (typeof message.caption === 'string' ? message.caption : '');
  let command = commandOf(text);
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

  if (isPrivate) {
    await db.update(users).set({ privateStarted: 1 }).where(eq(users.tgId, sender.id)).run();
  }

  const user = await db.select().from(users).where(eq(users.tgId, sender.id)).get();
  const userLanguage = languageOf(user?.language || sender.language_code?.slice(0, 2));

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
    let groupConfig = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get();
    if (!groupConfig) {
      await db.insert(groupSettings).values({
        chatId: chat.id, moderationEnabled: 1, language: 'uz',
        autoEventsEnabled: 1, lastEventAt: Math.floor(Date.now() / 1000), updatedAt: new Date(),
      }).run();
    }
    const memberKey = `${chat.id}:${sender.id}`;
    const playfulSignal = /(😂|🤣|😅|😆|haha|lol|hazil|ахаха|хаха)/iu.test(text) ? 1 : 0;
    const questionSignal = /[?؟]$/u.test(text.trim()) ? 1 : 0;
    const emojiSignal = /\p{Extended_Pictographic}/u.test(text) ? 1 : 0;
    const shortSignal = text.length > 0 && text.length <= 40 ? 1 : 0;
    await db.insert(groupMembers).values({
      key: memberKey,
      chatId: chat.id,
      userId: sender.id,
      firstName: (sender.first_name || 'User').slice(0, 40),
      messagesCount: 1,
      playfulCount: playfulSignal,
      questionCount: questionSignal,
      emojiCount: emojiSignal,
      shortCount: shortSignal,
      lastSeenAt: new Date(),
    }).onConflictDoUpdate({
      target: groupMembers.key,
      set: {
        firstName: (sender.first_name || 'User').slice(0, 40),
        messagesCount: sql`${groupMembers.messagesCount} + 1`,
        playfulCount: sql`${groupMembers.playfulCount} + ${playfulSignal}`,
        questionCount: sql`${groupMembers.questionCount} + ${questionSignal}`,
        emojiCount: sql`${groupMembers.emojiCount} + ${emojiSignal}`,
        shortCount: sql`${groupMembers.shortCount} + ${shortSignal}`,
        lastSeenAt: new Date(),
      },
    }).run();
  }

  const groupLanguage = !isPrivate
    ? languageOf((await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get())?.language || userLanguage)
    : userLanguage;
  const lang = groupLanguage;
  command = normalizeCommand(command, lang);

  // Remove group command messages while keeping the bot's replies visible.
  // Deletion is best-effort; Telegram requires the bot to have delete-message rights.
  if (!isPrivate && text.trim().startsWith('/')) {
    try {
      await api.deleteMessage({ chat_id: chat.id, message_id: message.message_id });
    } catch {
      // Continue processing if the bot cannot delete the command message.
    }
  }

  if (command === '/unreg' || command === '/reg') {
    const optedOut = command === '/unreg' ? 1 : 0;
    await db.update(users).set({ calloutOptOut: optedOut }).where(eq(users.tgId, sender.id)).run();
    return reply(chat.id, t(lang, optedOut ? 'calloutOptedOut' : 'calloutOptedIn'), message.message_id);
  }

  // One-to-one hidden group message relay. Message text is never persisted.
  if (!isPrivate && command === '/sir') {
    const parts = text.trim().split(/\s+/);
    const repliedUser = message.reply_to_message?.from;
    let target = repliedUser && !repliedUser.is_bot ? repliedUser : null;
    let body = '';
    if (target) {
      body = parts.slice(1).join(' ');
    } else if (parts[1]?.startsWith('@')) {
      const username = parts[1].slice(1).toLowerCase();
      const recipient = await db.select().from(users).where(sql`lower(${users.username}) = ${username}`).get();
      if (recipient) target = { id: recipient.tgId, first_name: recipient.firstName || 'A’zo' };
      body = parts.slice(2).join(' ');
    }
    if (!target || !body || body.length > 3000 || target.id === sender.id) {
      return reply(chat.id, t(lang, 'hiddenUsage'), message.message_id);
    }
    const senderRecord = await db.select().from(users).where(eq(users.tgId, sender.id)).get();
    const recipientRecord = await db.select().from(users).where(eq(users.tgId, target.id)).get();
    const member = await db.select().from(groupMembers).where(eq(groupMembers.key, `${chat.id}:${target.id}`)).get();
    if (senderRecord?.privateStarted !== 1) {
      return reply(chat.id, t(lang, 'hiddenStartSender'), message.message_id);
    }
    if (!member || recipientRecord?.privateStarted !== 1) {
      return reply(chat.id, t(lang, 'hiddenStartRecipient'), message.message_id);
    }
    const senderName = (sender.first_name || 'A’zo').replace(/[\r\n]+/g, ' ').slice(0, 40);
    const recipientName = (target.first_name || 'A’zo').replace(/[\r\n]+/g, ' ').slice(0, 40);
    // The group command was already removed by the shared cleanup above.
    try {
      await api.sendMessage({ chat_id: target.id, text: t(languageOf(recipientRecord.language), 'hiddenReceived', senderName, body) });
      await api.sendMessage({ chat_id: sender.id, text: t(userLanguage, 'hiddenSent', recipientName, body) });
    } catch {
      return reply(chat.id, t(lang, 'hiddenDeliveryFailed'));
    }
    return;
  }

  if (!isPrivate && ['/groupadmin', '/grouplang', '/events', '/warn', '/warnings', '/resetwarns', '/del', '/mute', '/all', '/call'].includes(command)) {
    if (!await requesterIsChatAdmin(chat.id, sender.id)) {
      return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    }
    const settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get();
    if (command === '/groupadmin') {
      const privateUser = await db.select().from(users).where(eq(users.tgId, sender.id)).get();
      if (privateUser?.privateStarted !== 1) {
        return reply(chat.id, t(lang, 'adminOpenPrivateFirst'), message.message_id);
      }
      try {
        try { await syncChatCommands(api, chat.id, settings?.language || lang); } catch { /* Keep the panel available if Telegram command scopes cannot be synced. */ }
        await api.sendMessage({
          chat_id: sender.id,
          text: t(settings?.language || 'uz', 'adminPrivatePanel', chat.title || 'Guruh'),
          reply_markup: { inline_keyboard: [
            [{ text: t(settings?.language || 'uz', 'adminModeration'), callback_data: `adminmenu:${chat.id}:moderation` }],
            [{ text: t(settings?.language || 'uz', 'adminAutomation'), callback_data: `adminmenu:${chat.id}:automation` }],
            [{ text: t(settings?.language || 'uz', 'menuGames'), callback_data: `adminmenu:${chat.id}:games` }],
            [{ text: t(settings?.language || 'uz', 'menuStats'), callback_data: `adminmenu:${chat.id}:stats` }],
            [{ text: t(settings?.language || 'uz', 'adminWarnings'), callback_data: `adminmenu:${chat.id}:warnings` }],
            [{ text: t(settings?.language || 'uz', 'adminCalloutAll'), callback_data: `adminmenu:${chat.id}:callall` }],
            [{ text: t(settings?.language || 'uz', 'adminCalloutActive'), callback_data: `adminmenu:${chat.id}:callactive` }],
            [{ text: t(settings?.language || 'uz', 'adminBack'), callback_data: `adminmenu:${chat.id}:home` }],
          ] },
        });
        return reply(chat.id, t(lang, 'adminPanelSent'), message.message_id);
      } catch {
        return reply(chat.id, t(lang, 'adminOpenPrivateFirst'), message.message_id);
      }
    }
    if (command === '/all' || command === '/call') {
      const mode = command === '/call' ? 'active' : 'all';
      const result = await callGroupMembers(chat.id, mode);
      if (result.ok) return reply(chat.id, t(lang, mode === 'active' ? 'calloutActiveDone' : 'calloutAllDone', result.sent, result.messages), message.message_id);
      if (result.reason === 'cooldown') return reply(chat.id, t(lang, 'calloutCooldown', Math.ceil(result.remainingSeconds / 60)), message.message_id);
      if (result.reason === 'partial') return reply(chat.id, t(lang, 'calloutPartial', result.sent, result.total), message.message_id);
      return reply(chat.id, t(lang, 'calloutEmpty'), message.message_id);
    }
    if (command === '/grouplang') {
      const requested = text.trim().split(/\s+/)[1]?.toLowerCase();
      if (!['uz', 'ru', 'en'].includes(requested)) return reply(chat.id, t(lang, 'badGroupLang'), message.message_id);
      await db.update(groupSettings).set({ language: requested, updatedAt: new Date() }).where(eq(groupSettings.chatId, chat.id)).run();
      try { await syncChatCommands(api, chat.id, requested); } catch { /* Keep language setting even if Telegram menu sync fails. */ }
      return reply(chat.id, t(requested, 'groupLangSet') + requested);
    }
    if (command === '/events') {
      const requested = text.trim().split(/\s+/)[1]?.toLowerCase();
      if (!['on', 'off'].includes(requested)) return reply(chat.id, t(lang, 'badEvents'), message.message_id);
      await db.update(groupSettings).set({
        autoEventsEnabled: requested === 'on' ? 1 : 0,
        updatedAt: new Date(),
      }).where(eq(groupSettings.chatId, chat.id)).run();
      return reply(chat.id, t(lang, requested === 'on' ? 'eventsEnabled' : 'eventsDisabled'), message.message_id);
    }
    const target = message.reply_to_message?.from;
    if (!target || target.is_bot) {
      const key = command === '/warn' ? 'warnUsage'
        : command === '/del' ? 'deleteUsage'
          : command === '/mute' ? 'muteUsage' : 'warnUsage';
      return reply(chat.id, t(lang, key), message.message_id);
    }
    if (await requesterIsChatAdmin(chat.id, target.id)) {
      return reply(chat.id, t(lang, 'targetAdmin'), message.message_id);
    }
    const targetName = (target.first_name || 'User').replace(/[\r\n]+/g, ' ').slice(0, 40);
    const warningKey = `${chat.id}:${target.id}`;
    const warning = await db.select().from(groupWarnings).where(eq(groupWarnings.key, warningKey)).get();

    if (command === '/warn') {
      const now = Math.floor(Date.now() / 1000);
      if (warning) {
        await db.update(groupWarnings).set({
          firstName: targetName,
          count: sql`${groupWarnings.count} + 1`,
          updatedAt: now,
        }).where(eq(groupWarnings.key, warningKey)).run();
      } else {
        await db.insert(groupWarnings).values({
          key: warningKey, chatId: chat.id, userId: target.id,
          firstName: targetName, count: 1, updatedAt: now,
        }).run();
      }
      const updated = await db.select().from(groupWarnings).where(eq(groupWarnings.key, warningKey)).get();
      return reply(chat.id, t(lang, 'warnAdded', targetName, updated?.count || 1), message.message_id);
    }
    if (command === '/warnings') {
      return reply(chat.id, t(lang, 'warnings', targetName, warning?.count || 0), message.message_id);
    }
    if (command === '/resetwarns') {
      if (warning) await db.update(groupWarnings).set({ count: 0, updatedAt: Math.floor(Date.now() / 1000) })
        .where(eq(groupWarnings.key, warningKey)).run();
      return reply(chat.id, t(lang, 'warningsReset'), message.message_id);
    }
    if (command === '/del') {
      try {
        await api.deleteMessage({ chat_id: chat.id, message_id: message.reply_to_message.message_id });
        return reply(chat.id, t(lang, 'deleteDone'), message.message_id);
      } catch {
        return reply(chat.id, t(lang, 'botRights'), message.message_id);
      }
    }
    if (command === '/mute') {
      const minutes = Number(text.trim().split(/\s+/)[1] || 10);
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
        return reply(chat.id, t(lang, 'muteUsage'), message.message_id);
      }
      try {
        await api.restrictChatMember({
          chat_id: chat.id, user_id: target.id,
          permissions: {
            can_send_messages: false, can_send_audios: false, can_send_documents: false,
            can_send_photos: false, can_send_videos: false, can_send_video_notes: false,
            can_send_voice_notes: false, can_send_polls: false, can_send_other_messages: false,
            can_add_web_page_previews: false,
          },
          use_independent_chat_permissions: true,
          until_date: Math.floor(Date.now() / 1000) + minutes * 60,
        });
        return reply(chat.id, t(lang, 'muted', targetName, minutes), message.message_id);
      } catch {
        return reply(chat.id, t(lang, 'botRights'), message.message_id);
      }
    }
  }

  if (!isPrivate && ['/modstatus', '/modon', '/modoff'].includes(command)) {
    const lang = groupLanguage;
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

  if (!isPrivate && moderationText && (await moderationEnabled(chat.id)
    || (await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get())?.autoMuteEnabled === 1
    || (await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get())?.antiLinksEnabled === 1
    || (await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get())?.antiMentionsEnabled === 1)) {
    const now = Math.floor(Date.now() / 1000);
    const rateKey = `${chat.id}:${sender.id}`;
    const previous = await db.select().from(groupRateLimits).where(eq(groupRateLimits.key, rateKey)).get();
    const sameWindow = previous && now - previous.windowStartedAt < 10;
    const windowStartedAt = sameWindow ? previous.windowStartedAt : now;
    const messageCount = sameWindow ? previous.messageCount + 1 : 1;
    const rateViolation = messageCount >= 8;
    const spamCheck = inspectSpam(moderationText);
    const moderationSettings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get();
    const entities = message.entities || message.caption_entities || [];
    const hasLink = /(?:https?:\/\/|www\.|t\.me\/|telegram\.me\/)[^\s]+|(?:^|[^\w@.-])[a-z0-9-]+(?:\.[a-z0-9-]+)+\b/iu.test(moderationText) || entities.some((entity) => entity.type === 'url' || entity.type === 'text_link');
    const mentionCount = [...moderationText.matchAll(/@[a-z0-9_]{5,}/giu)].length + entities.filter((entity) => entity.type === 'text_mention').length;
    const violation = rateViolation || spamCheck.suspicious
      || (moderationSettings?.antiLinksEnabled === 1 && hasLink)
      || (moderationSettings?.antiMentionsEnabled === 1 && mentionCount >= 5);
    const canWarnNow = !previous || now - previous.lastWarningAt >= 30;

    if (previous) {
      await db.update(groupRateLimits).set({ windowStartedAt, messageCount })
        .where(eq(groupRateLimits.key, rateKey)).run();
    } else {
      await db.insert(groupRateLimits).values({
        key: rateKey, windowStartedAt, messageCount, lastWarningAt: 0, warningCount: 0,
      }).run();
    }

    if (violation) {
      // Skip anonymous administrator posts and fail closed when Telegram cannot verify the sender's role.
      if (message.sender_chat) return;
      let senderIsAdmin;
      let senderVerified = false;
      try {
        const member = await api.getChatMember({ chat_id: chat.id, user_id: sender.id });
        senderVerified = Boolean(member);
        senderIsAdmin = isGroupAdministrator(member);
      } catch {
        return;
      }
      if (!senderVerified || senderIsAdmin) return;
      try { await api.deleteMessage({ chat_id: chat.id, message_id: message.message_id }); } catch { /* Bot may lack delete permission. */ }
      if (canWarnNow) {
        const settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get();
        if (settings?.autoMuteEnabled === 1) {
          const warningCount = nextAutomaticWarningCount(previous, now);
          if (shouldApplyAutomaticMute(settings, warningCount)) {
            try {
              await api.restrictChatMember({
                chat_id: chat.id, user_id: sender.id,
                permissions: {
                  can_send_messages: false, can_send_audios: false, can_send_documents: false,
                  can_send_photos: false, can_send_videos: false, can_send_video_notes: false,
                  can_send_voice_notes: false, can_send_polls: false, can_send_other_messages: false,
                  can_add_web_page_previews: false,
                },
                use_independent_chat_permissions: true,
                until_date: now + AUTO_MUTE_DURATION_SECONDS,
              });
              await db.update(groupRateLimits).set({ warningCount: 0, lastWarningAt: now })
                .where(eq(groupRateLimits.key, rateKey)).run();
              await reply(chat.id, t(lang, 'autoMuted', sender.first_name || 'A’zo', 10));
              return;
            } catch {
              await db.update(groupRateLimits).set({ warningCount: AUTO_MUTE_THRESHOLD - 1, lastWarningAt: now })
                .where(eq(groupRateLimits.key, rateKey)).run();
              await reply(chat.id, t(lang, 'autoMuteFailed'));
              return;
            }
          }
          await db.update(groupRateLimits).set({ warningCount, lastWarningAt: now })
            .where(eq(groupRateLimits.key, rateKey)).run();
          await reply(chat.id, t(lang, 'autoSpamWarning', warningCount, AUTO_MUTE_THRESHOLD));
          return;
        }
        await db.update(groupRateLimits).set({ warningCount: 0, lastWarningAt: now })
          .where(eq(groupRateLimits.key, rateKey)).run();
        await reply(chat.id, t(lang, rateViolation ? 'rateWarning' : 'spamWarning'));
      }
      return;
    }
  }


  if (!isPrivate && text && !text.startsWith('/') && message.reply_to_message?.message_id) {
    const savedRiddle = await db.select().from(groupGames).where(eq(groupGames.chatId, chat.id)).get();
    let riddleState = null;
    try { riddleState = JSON.parse(savedRiddle?.state || 'null'); } catch { riddleState = null; }
    if (riddleState?.kind === 'riddle' && riddleState.status === 'active'
      && Number(riddleState.messageId) === Number(message.reply_to_message.message_id)) {
      const now = Math.floor(Date.now() / 1000);
      if (now - Number(riddleState.startedAt || 0) > 600) {
        riddleState.status = 'expired';
        await db.update(groupGames).set({ state: JSON.stringify(riddleState), updatedAt: now }).where(eq(groupGames.chatId, chat.id)).run();
        return reply(chat.id, t(lang, 'riddleExpired'), message.message_id);
      }
      if (!isRiddleAnswer(text, riddleState)) {
        return reply(chat.id, t(lang, 'riddleTryAgain'), message.message_id);
      }
      riddleState.status = 'finished';
      riddleState.solvedBy = sender.id;
      await db.update(groupGames).set({ state: JSON.stringify(riddleState), updatedAt: now }).where(eq(groupGames.chatId, chat.id)).run();
      const scoreKey = `${chat.id}:${sender.id}`;
      const previousScore = await db.select().from(riddleScores).where(eq(riddleScores.key, scoreKey)).get();
      const day = new Date().toISOString().slice(0, 10);
      const awardPoint = shouldAwardRiddlePoint(previousScore, day);
      if (previousScore) {
        await db.update(riddleScores).set({
          firstName: (sender.first_name || 'User').slice(0, 40),
          points: awardPoint ? sql`${riddleScores.points} + 1` : riddleScores.points,
          solvedCount: sql`${riddleScores.solvedCount} + 1`,
          lastSolvedDay: awardPoint ? day : previousScore.lastSolvedDay,
        }).where(eq(riddleScores.key, scoreKey)).run();
      } else {
        await db.insert(riddleScores).values({
          key: scoreKey, chatId: chat.id, userId: sender.id,
          firstName: (sender.first_name || 'User').slice(0, 40),
          points: 1, solvedCount: 1, lastSolvedDay: day,
        }).run();
      }
      return reply(chat.id, awardPoint
        ? t(lang, 'riddleCorrect', riddleState.displayAnswer)
        : t(lang, 'riddleAlreadyScored'), message.message_id);
    }
  }

  if (!isPrivate && text && BOT_USERNAME) {
    const memberStyle = await db.select().from(groupMembers)
      .where(eq(groupMembers.key, `${chat.id}:${sender.id}`)).get();
    const response = addressedReply({
      text,
      language: lang,
      styleProfile: memberStyle,
      botUsername: BOT_USERNAME,
      replyToBot: message.reply_to_message?.from?.is_bot === true
        && message.reply_to_message?.from?.username?.toLowerCase() === BOT_USERNAME.toLowerCase(),
      mentionEntities: message.entities || [],
      firstName: (sender.first_name || 'do‘st').replace(/[\r\n]+/g, ' ').slice(0, 40),
    });
    if (response) return reply(chat.id, response, message.message_id);
  }

  const repliedToChainMessage = message.reply_to_message?.from?.is_bot === true;
  if (!isPrivate && text && !text.startsWith('/') && repliedToChainMessage) {
    const game = await db.select().from(groupWordChains).where(eq(groupWordChains.chatId, chat.id)).get();
    if (isExpectedWordChainReply(game, message.reply_to_message.message_id)) {
      const lang = groupLanguage;
      if (!game.currentWord) return reply(chat.id, t(lang, 'wordChainNoGame'), message.message_id);
      const now = Math.floor(Date.now() / 1000);
      if (now - game.updatedAt > 600) {
        await db.update(groupWordChains).set({ currentWord: '', usedWords: '[]', promptMessageId: 0, updatedAt: 0 }).where(eq(groupWordChains.chatId, chat.id)).run();
        return reply(chat.id, t(lang, 'wordChainExpired'), message.message_id);
      }
      if (sender.id === game.lastUserId) return reply(chat.id, t(lang, 'wordChainOtherPlayer'), message.message_id);
      const move = validateNextWord(game.currentWord, text, lang);
      if (!move.word) return reply(chat.id, t(lang, 'wordChainOneWord'), message.message_id);
      if (!move.valid) return reply(chat.id, t(lang, 'wordChainWrong', move.required), message.message_id);
      let usedWords = [];
      try { usedWords = JSON.parse(game.usedWords || '[]'); } catch { usedWords = []; }
      if (hasWordBeenUsed(usedWords, move.word)) return reply(chat.id, t(lang, 'wordChainRepeated'), message.message_id);
      const nextLetter = requiredFirstLetter(move.word, lang);
      const turns = game.turnCount + 1;
      const safeName = (sender.first_name || 'User').replace(/[\r\n]+/g, ' ').slice(0, 40);
      const sent = await reply(chat.id, t(lang, 'wordChainMove', safeName, move.word, nextLetter, turns), message.message_id);
      await db.update(groupWordChains).set({
        currentWord: move.word,
        usedWords: JSON.stringify(addWordToHistory(usedWords, move.word)),
        lastUserId: sender.id,
        promptMessageId: sent?.message_id || sent?.result?.message_id || 0,
        turnCount: turns,
        updatedAt: now,
      }).where(eq(groupWordChains.chatId, chat.id)).run();
      return;
    }
  }

  if (!text.startsWith('/')) return;
  if (command === '/games') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    return reply(chat.id, t(lang, 'adminUseGroupadmin'), message.message_id);
  }

  if (command === '/groupmenu') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) {
      return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    }
    return reply(chat.id, t(lang, 'adminUseGroupadmin'), message.message_id);
  }



  if (command === '/start') return reply(chat.id, t(lang, 'start'), message.message_id, {
    inline_keyboard: [[
      { text: '🇺🇿 O‘zbekcha', callback_data: 'lang:uz' },
      { text: '🇷🇺 Русский', callback_data: 'lang:ru' },
      { text: '🇬🇧 English', callback_data: 'lang:en' },
    ]],
  });
  if (command === '/help') {
    if (isPrivate) return reply(chat.id, t(lang, 'helpCommands'), message.message_id);
    const menuLanguage = languageOf((await db.select().from(groupSettings).where(eq(groupSettings.chatId, chat.id)).get())?.language || lang);
    return reply(chat.id, t(menuLanguage, 'help'), message.message_id, {
      inline_keyboard: [
        [{ text: t(menuLanguage, 'menuCommunity'), callback_data: 'menu:community' }],
        [{ text: t(menuLanguage, 'menuHidden'), callback_data: 'menu:hidden' }, { text: t(menuLanguage, 'menuHelp'), callback_data: 'menu:help' }],
      ],
    });
  }

  if (command === '/profile') {
    if (!isPrivate) return reply(chat.id, t(lang, 'privateOnly'), message.message_id);
    return reply(chat.id, t(lang, 'profile', user), message.message_id);
  }

  if (command === '/lang') {
    const requested = text.trim().split(/\s+/)[1]?.toLowerCase();
    if (!['uz', 'ru', 'en'].includes(requested)) {
      return reply(chat.id, t(lang, isPrivate ? 'badLang' : 'badGroupLang'), message.message_id);
    }
    if (isPrivate) {
      await db.update(users).set({ language: requested }).where(eq(users.tgId, sender.id)).run();
      try { await syncChatCommands(api, chat.id, requested); } catch { /* Telegram command-menu sync can be retried after language selection. */ }
    } else {
      if (!await requesterIsChatAdmin(chat.id, sender.id)) {
        return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
      }
      await db.update(groupSettings).set({ language: requested, updatedAt: new Date() })
        .where(eq(groupSettings.chatId, chat.id)).run();
      try { await syncChatCommands(api, chat.id, requested); } catch { /* Keep the group language even if Telegram menu sync fails. */ }
    }
    return reply(chat.id, t(requested, isPrivate ? 'langSet' : 'groupLangSet') + requested, message.message_id);
  }

  if (command === '/zanjir') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const startWord = dailyStartWord(lang, Date.now() + Math.abs(Number(chat.id)));
    const now = Math.floor(Date.now() / 1000);
    await db.insert(groupWordChains).values({
      chatId: chat.id,
      currentWord: startWord,
      usedWords: JSON.stringify([startWord]),
      lastUserId: sender.id,
      promptMessageId: 0,
      turnCount: 0,
      updatedAt: now,
    }).onConflictDoUpdate({
      target: groupWordChains.chatId,
      set: { currentWord: startWord, usedWords: JSON.stringify([startWord]), lastUserId: sender.id, promptMessageId: 0, turnCount: 0, updatedAt: now },
    }).run();
    const sent = await reply(chat.id, t(lang, 'wordChainStarted', startWord, requiredFirstLetter(startWord, lang)), message.message_id);
    await db.update(groupWordChains).set({ promptMessageId: sent?.message_id || sent?.result?.message_id || 0 })
      .where(eq(groupWordChains.chatId, chat.id)).run();
    return;
  }

  if (command === '/zanjirstop') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const game = await db.select().from(groupWordChains).where(eq(groupWordChains.chatId, chat.id)).get();
    if (!game) return reply(chat.id, t(lang, 'wordChainNoGame'), message.message_id);
    await db.update(groupWordChains).set({ currentWord: '', usedWords: '[]', promptMessageId: 0, updatedAt: 0 }).where(eq(groupWordChains.chatId, chat.id)).run();
    return reply(chat.id, t(lang, 'wordChainStopped'), message.message_id);
  }

  if (command === '/hazil') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    return reply(chat.id, `😄 ${dailyJoke(lang, Date.now() + Math.abs(Number(chat.id)))}`, message.message_id);
  }

  if (command === '/topishmoq') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const riddle = dailyRiddle(lang, Date.now() + Math.abs(Number(chat.id)));
    const now = Math.floor(Date.now() / 1000);
    const sent = await reply(chat.id, `🧩 ${riddle.question}`, message.message_id);
    const state = {
      kind: 'riddle', status: 'active', question: riddle.question,
      answers: riddle.answers, displayAnswer: riddle.displayAnswer,
      startedBy: sender.id, startedAt: now,
      messageId: sent?.message_id || sent?.result?.message_id || null,
    };
    await db.insert(groupGames).values({ chatId: chat.id, state: JSON.stringify(state), updatedAt: now })
      .onConflictDoUpdate({ target: groupGames.chatId, set: { state: JSON.stringify(state), updatedAt: now } }).run();
    return;
  }

  if (command === '/faollar') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    return reply(chat.id, t(lang, 'adminUseGroupadmin'), message.message_id);
  }

  if (command === '/reyting') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    return reply(chat.id, t(lang, 'adminUseGroupadmin'), message.message_id);
  }

  if (command === '/bahs') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const debate = dailyDebate(lang, Date.now() + Math.abs(Number(chat.id)));
    return reply(chat.id, t(lang, 'debatePrompt', debate.topic, debate.left, debate.right), message.message_id);
  }

  if (command === '/jamoa') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const challenge = dailyGroupChallenge(lang, Date.now() + Math.abs(Number(chat.id)));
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
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const prompt = dailyGroupPrompt(lang, Date.now() + Math.abs(Number(chat.id)));
    return api.sendPoll({
      chat_id: chat.id,
      question: prompt.question,
      options: prompt.options,
      is_anonymous: false,
      allows_multiple_answers: false,
    });
  }

  if (command === '/quiz') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    const quiz = quizQuestion(lang, Date.now() + Math.abs(Number(chat.id)));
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
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    if (!await requesterIsChatAdmin(chat.id, sender.id)) return reply(chat.id, t(lang, 'groupAdminOnly'), message.message_id);
    return reply(chat.id, t(lang, 'adminUseGroupadmin'), message.message_id);
  }

  if (command === '/rules') {
    if (isPrivate) return reply(chat.id, t(lang, 'groupOnly'), message.message_id);
    return reply(chat.id, t(lang, 'rules'), message.message_id);
  }

  if (command === '/admin') {
    // Keep the owner command completely silent for everyone else, including group chats.
    if (!isPrivate || OWNER_USER_ID === 0 || sender.id !== OWNER_USER_ID) return;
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
    return reply(chat.id, t(lang, 'stats', stats), undefined, {
      inline_keyboard: [[{ text: t(lang, 'ownerRefresh'), callback_data: 'owner:refresh' }]],
    });
  }
}
