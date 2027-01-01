import { api, db } from 'sdk';
import { eq, or } from 'sdk/db';
import { chats, groupSettings, groupGames } from '../schema.js';
import { startGroupGame, renderGroupGame, shouldStartAutomaticGame } from '../lib/groupGameEngine.js';

const GAME_INTERVAL_SECONDS = 30 * 60;
const ACTIVE_GROUP_DAYS = 30;
const GAME_KINDS = ['detective', 'roles', 'survival', 'teams'];

export default async function () {
  const now = Math.floor(Date.now() / 1000);
  const groups = await db.select().from(chats)
    .where(or(eq(chats.type, 'group'), eq(chats.type, 'supergroup')))
    .all();

  for (const group of groups) {
    const seenAt = group.lastSeenAt instanceof Date
      ? Math.floor(group.lastSeenAt.getTime() / 1000)
      : Number(group.lastSeenAt || 0);
    if (seenAt && now - seenAt > ACTIVE_GROUP_DAYS * 86400) continue;

    let settings = await db.select().from(groupSettings)
      .where(eq(groupSettings.chatId, group.chatId)).get();
    if (!settings) {
      await db.insert(groupSettings).values({
        chatId: group.chatId,
        moderationEnabled: 1,
        language: 'uz',
        autoEventsEnabled: 1,
        lastEventAt: now,
        updatedAt: new Date(),
      }).run();
      continue;
    }
    if (settings.autoEventsEnabled === 0) continue;

    const lastEventAt = Number(settings.lastEventAt || 0);
    const savedGame = await db.select().from(groupGames)
      .where(eq(groupGames.chatId, group.chatId)).get();
    let activeGame = null;
    if (savedGame) {
      try {
        activeGame = JSON.parse(savedGame.state);
        activeGame.updatedAt = Number(savedGame.updatedAt || 0);
      } catch {
        activeGame = null;
      }
    }
    if (!shouldStartAutomaticGame(lastEventAt, now, activeGame)) continue;

    const language = ['uz', 'ru', 'en'].includes(settings.language) ? settings.language : 'uz';
    const seed = Math.floor(now / GAME_INTERVAL_SECONDS) + Math.abs(Number(group.chatId) % GAME_KINDS.length);
    const kind = GAME_KINDS[Math.abs(seed) % GAME_KINDS.length];
    const state = startGroupGame(language, kind);
    if (!state) continue;
    state.startedBy = 'bot';
    state.startedAt = now;

    try {
      const view = renderGroupGame(language, state);
      const sent = await api.sendMessage({
        chat_id: group.chatId,
        text: view.text,
        reply_markup: { inline_keyboard: view.keyboard },
      });
      state.messageId = sent?.message_id || sent?.result?.message_id || null;
      await db.insert(groupGames).values({
        chatId: group.chatId,
        state: JSON.stringify(state),
        updatedAt: now,
      }).onConflictDoUpdate({
        target: groupGames.chatId,
        set: { state: JSON.stringify(state), updatedAt: now },
      }).run();
      await db.update(groupSettings).set({ lastEventAt: now })
        .where(eq(groupSettings.chatId, group.chatId)).run();
    } catch {
      // A group may have removed the bot or restricted its posting permissions.
    }
  }
}
