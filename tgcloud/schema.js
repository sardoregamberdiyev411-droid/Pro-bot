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


// Per-user, per-group counters only; no message text or content hashes are stored.
export const groupRateLimits = table('group_rate_limits', {
  key: text('key').primaryKey(),
  windowStartedAt: integer('window_started_at').notNull(),
  messageCount: integer('message_count').notNull().default(0),
  lastWarningAt: integer('last_warning_at').notNull().default(0),
});

// Per-group moderation switches; absent rows keep safe default behavior enabled.
export const groupSettings = table('group_settings', {
  chatId: integer('chat_id').primaryKey(),
  moderationEnabled: integer('moderation_enabled').notNull().default(1),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});
