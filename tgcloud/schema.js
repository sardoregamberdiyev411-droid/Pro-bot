import { table, integer, text, index, sql } from 'sdk/db';

export const users = table('users', {
  tgId: integer('tg_id').primaryKey(),
  firstName: text('first_name'),
  username: text('username'),
  language: text('language').notNull().default('uz'),
  messagesCount: integer('messages_count').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  lastSeenAt: integer('last_seen_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({ lastSeenIdx: index('idx_users_last_seen').on(t.lastSeenAt) }));

export const chats = table('chats', {
  chatId: integer('chat_id').primaryKey(),
  type: text('type').notNull(),
  title: text('title'),
  messagesCount: integer('messages_count').notNull().default(0),
  dailyMessagesCount: integer('daily_messages_count').notNull().default(0),
  activityDay: text('activity_day'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  lastSeenAt: integer('last_seen_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({ lastSeenIdx: index('idx_chats_last_seen').on(t.lastSeenAt) }));
