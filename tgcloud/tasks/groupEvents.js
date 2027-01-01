import { api, db } from 'sdk';
import { eq, or } from 'sdk/db';
import { chats, groupSettings, groupGames } from '../schema.js';
import { dailyDebate } from '../lib/debate.js';
import { dailyGroupChallenge } from '../lib/groupChallenge.js';
import { dailyGroupPrompt } from '../lib/groupPrompt.js';
import { dailyJoke } from '../lib/jokes.js';
import { dailyRiddle } from '../lib/riddle.js';
import { quizQuestion } from '../lib/quiz.js';
import { startGroupGame, renderGroupGame } from '../lib/groupGameEngine.js';

const EVENT_INTERVAL_SECONDS = 4 * 60 * 60;
const ACTIVE_GROUP_DAYS = 30;

export default async function () {
  const now = Math.floor(Date.now() / 1000);
  const localHour = (new Date().getUTCHours() + 5) % 24;
  if (localHour < 9 || localHour > 21) return;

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
    if (!lastEventAt || now - lastEventAt < EVENT_INTERVAL_SECONDS) {
      if (!lastEventAt) {
        await db.update(groupSettings).set({ lastEventAt: now })
          .where(eq(groupSettings.chatId, group.chatId)).run();
      }
      continue;
    }

    const language = ['uz', 'ru', 'en'].includes(settings.language) ? settings.language : 'uz';
    const seed = Math.floor(now / 86400) + Math.abs(Number(group.chatId) % 997);
    const eventType = Math.abs(Math.floor(now / EVENT_INTERVAL_SECONDS) + Number(group.chatId)) % 8;

    try {
      if (eventType === 0) {
        const challenge = dailyGroupChallenge(language, seed);
        await api.sendMessage({ chat_id: group.chatId, text: challenge.intro });
        await api.sendPoll({
          chat_id: group.chatId,
          question: challenge.question,
          options: challenge.options,
          is_anonymous: false,
          allows_multiple_answers: false,
          open_period: 300,
        });
      } else if (eventType === 1) {
        const prompt = dailyGroupPrompt(language, seed);
        await api.sendPoll({
          chat_id: group.chatId,
          question: prompt.question,
          options: prompt.options,
          is_anonymous: false,
          allows_multiple_answers: false,
          open_period: 300,
        });
      } else if (eventType === 2) {
        const debate = dailyDebate(language, seed);
        await api.sendMessage({
          chat_id: group.chatId,
          text: `⚖️ ${language === 'uz' ? 'Guruh bahsi' : language === 'ru' ? 'Обсуждение группы' : 'Group debate'}: ${debate.topic}\n1️⃣ ${debate.left}\n2️⃣ ${debate.right}\n\n${language === 'uz' ? 'Fikringizni yozing, bir-biringizni hurmat qiling.' : language === 'ru' ? 'Поделитесь мнением и уважайте друг друга.' : 'Share your view and respect each other.'}`,
        });
      } else if (eventType === 3) {
        const riddle = dailyRiddle(language, seed);
        await api.sendMessage({ chat_id: group.chatId, text: `🧩 ${riddle.question}` });
      } else if (eventType === 4) {
        await api.sendMessage({ chat_id: group.chatId, text: `😄 ${dailyJoke(language, seed)}` });
      } else if (eventType === 5) {
        const quiz = quizQuestion(language, seed);
        await api.sendPoll({
          chat_id: group.chatId,
          question: quiz.question,
          options: quiz.options.map((option) => ({ text: option })),
          type: 'quiz',
          correct_option_id: quiz.correct,
          explanation: quiz.explanation,
          is_anonymous: true,
          open_period: 300,
        });
      } else {
        const kinds = ['detective', 'roles', 'survival', 'teams'];
        const kind = kinds[eventType === 6 ? 0 : seed % kinds.length];
        const state = startGroupGame(language, kind);
        const view = renderGroupGame(language, state);
        await db.insert(groupGames).values({
          chatId: group.chatId,
          state: JSON.stringify(state),
          updatedAt: now,
        }).onConflictDoUpdate({
          target: groupGames.chatId,
          set: { state: JSON.stringify(state), updatedAt: now },
        }).run();
        await api.sendMessage({
          chat_id: group.chatId,
          text: view.text,
          reply_markup: { inline_keyboard: view.keyboard },
        });
      }

      await db.update(groupSettings).set({ lastEventAt: now })
        .where(eq(groupSettings.chatId, group.chatId)).run();
    } catch {
      // A group may have removed the bot or restricted its posting permissions.
    }
  }
}
