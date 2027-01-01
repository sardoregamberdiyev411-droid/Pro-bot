import { api, db } from 'sdk';
import { users, groupSettings } from '../schema.js';
import { eq } from 'sdk/db';
import { isGroupAdministrator } from '../lib/moderation.js';
import { languageOf, t } from '../lib/i18n.js';

export default async function (query) {
  if (!query?.id) return;

  const eventMatch = /^events:(on|off)$/.exec(query.data || '');
  if (eventMatch) {
    const chatId = query.message?.chat?.id;
    const chatType = query.message?.chat?.type;
    if (!chatId || !['group', 'supergroup'].includes(chatType) || !query.from?.id) {
      await api.answerCallbackQuery({ callback_query_id: query.id });
      return;
    }
    try {
      const member = await api.getChatMember({ chat_id: chatId, user_id: query.from.id });
      if (!isGroupAdministrator(member)) {
        await api.answerCallbackQuery({ callback_query_id: query.id, text: t(languageOf(query.message?.chat?.language_code), 'eventsAdminOnly'), show_alert: true });
        return;
      }
      const enabled = eventMatch[1] === 'on' ? 1 : 0;
      await db.update(groupSettings).set({ autoEventsEnabled: enabled, updatedAt: new Date() })
        .where(eq(groupSettings.chatId, chatId)).run();
      const settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get();
      const language = languageOf(settings?.language || 'uz');
      await api.editMessageText({
        chat_id: chatId,
        message_id: query.message.message_id,
        text: t(language, 'groupAdminPanel', settings?.language || 'uz',
          settings?.moderationEnabled === 0 ? 'OFF' : 'ON', enabled ? 'ON' : 'OFF',
          settings?.autoMuteEnabled === 1 ? 'ON' : 'OFF'),
        reply_markup: { inline_keyboard: [
          [{ text: t(language, enabled ? 'eventsOffButton' : 'eventsOnButton'), callback_data: enabled ? 'events:off' : 'events:on' }],
          [{ text: t(language, settings?.autoMuteEnabled === 1 ? 'autoMuteOffButton' : 'autoMuteOnButton'), callback_data: settings?.autoMuteEnabled === 1 ? 'automute:off' : 'automute:on' }],
        ] },
      });
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, enabled ? 'eventsOnAlert' : 'eventsOffAlert') });
    } catch {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t('uz', 'eventsUpdateError'), show_alert: true });
    }
    return;
  }

  const autoMuteMatch = /^automute:(on|off)$/.exec(query.data || '');
  if (autoMuteMatch) {
    const chatId = query.message?.chat?.id;
    const chatType = query.message?.chat?.type;
    if (!chatId || !['group', 'supergroup'].includes(chatType) || !query.from?.id) {
      await api.answerCallbackQuery({ callback_query_id: query.id });
      return;
    }
    try {
      const member = await api.getChatMember({ chat_id: chatId, user_id: query.from.id });
      if (!isGroupAdministrator(member)) {
        await api.answerCallbackQuery({ callback_query_id: query.id, text: t('uz', 'eventsAdminOnly'), show_alert: true });
        return;
      }
      const enabled = autoMuteMatch[1] === 'on' ? 1 : 0;
      await db.update(groupSettings).set({ autoMuteEnabled: enabled, updatedAt: new Date() })
        .where(eq(groupSettings.chatId, chatId)).run();
      const settings = await db.select().from(groupSettings).where(eq(groupSettings.chatId, chatId)).get();
      const language = languageOf(settings?.language || 'uz');
      await api.editMessageText({
        chat_id: chatId, message_id: query.message.message_id,
        text: t(language, 'groupAdminPanel', settings?.language || 'uz',
          settings?.moderationEnabled === 0 ? 'OFF' : 'ON',
          settings?.autoEventsEnabled === 0 ? 'OFF' : 'ON', enabled ? 'ON' : 'OFF'),
        reply_markup: { inline_keyboard: [
          [{ text: t(language, settings?.autoEventsEnabled === 0 ? 'eventsOnButton' : 'eventsOffButton'), callback_data: settings?.autoEventsEnabled === 0 ? 'events:on' : 'events:off' }],
          [{ text: t(language, enabled ? 'autoMuteOffButton' : 'autoMuteOnButton'), callback_data: enabled ? 'automute:off' : 'automute:on' }],
        ] },
      });
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t(language, enabled ? 'autoMuteOnAlert' : 'autoMuteOffAlert') });
    } catch {
      await api.answerCallbackQuery({ callback_query_id: query.id, text: t('uz', 'eventsUpdateError'), show_alert: true });
    }
    return;
  }

  const match = /^lang:(uz|ru|en)$/.exec(query.data || '');
  if (!match || !query.from?.id) {
    await api.answerCallbackQuery({ callback_query_id: query.id });
    return;
  }

  const language = languageOf(match[1]);
  const person = query.from;
  await db.insert(users).values({
    tgId: person.id,
    firstName: person.first_name || '',
    username: person.username || null,
    language,
    messagesCount: 0,
  }).onConflictDoUpdate({
    target: users.tgId,
    set: {
      firstName: person.first_name || '',
      username: person.username || null,
      language,
      lastSeenAt: new Date(),
    },
  }).run();

  await api.answerCallbackQuery({
    callback_query_id: query.id,
    text: t(language, 'langSet') + language,
  });
}
