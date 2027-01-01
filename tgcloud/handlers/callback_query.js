import { api, db } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import { languageOf, t } from '../lib/i18n.js';

const LANGUAGES = ['uz', 'ru', 'en'];

export default async function (query) {
  if (!query?.id) return;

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
