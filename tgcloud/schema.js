import { table, integer, text, index, sql } from 'sdk/db';

export const users = table('users', {
  tgId: integer('tg_id').primaryKey(),
  privateStarted: integer('private_started').notNull().default(0),
  firstName: text('first_name'),
  username: text('username'),
  language: text('language').notNull().default('uz'),
  messagesCount: integer('messages_count').notNull().default(0),
  calloutOptOut: integer('callout_opt_out').notNull().default(0),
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
  warningCount: integer('warning_count').notNull().default(0),
});

// Per-group moderation switches; absent rows keep safe default behavior enabled.
export const groupSettings = table('group_settings', {
  chatId: integer('chat_id').primaryKey(),
  moderationEnabled: integer('moderation_enabled').notNull().default(1),
  language: text('language').notNull().default('uz'),
  autoEventsEnabled: integer('auto_events_enabled').notNull().default(1),
  autoMuteEnabled: integer('auto_mute_enabled').notNull().default(0),
  antiLinksEnabled: integer('anti_links_enabled').notNull().default(0),
  antiMentionsEnabled: integer('anti_mentions_enabled').notNull().default(0),
  lastEventAt: integer('last_event_at').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

 // Minimal game score only: group/user IDs, points, and last scoring day.
export const riddleScores = table('riddle_scores', {
  key: text('key').primaryKey(),
  chatId: integer('chat_id').notNull(),
  userId: integer('user_id').notNull(),
  firstName: text('first_name').notNull(),
  points: integer('points').notNull().default(0),
  solvedCount: integer('solved_count').notNull().default(0),
  lastSolvedDay: text('last_solved_day'),
}, (t) => ({ groupPointsIdx: index('idx_riddle_scores_group_points').on(t.chatId, t.points) }));


// Per-group participation totals only; message text is never stored.
export const groupMembers = table('group_members', {
  key: text('key').primaryKey(),
  chatId: integer('chat_id').notNull(),
  userId: integer('user_id').notNull(),
  firstName: text('first_name').notNull(),
  messagesCount: integer('messages_count').notNull().default(0),
  playfulCount: integer('playful_count').notNull().default(0),
  questionCount: integer('question_count').notNull().default(0),
  emojiCount: integer('emoji_count').notNull().default(0),
  shortCount: integer('short_count').notNull().default(0),
  lastSeenAt: integer('last_seen_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({ groupCountIdx: index('idx_group_members_count').on(t.chatId, t.messagesCount) }));


// Active group word-chain state; only the current word and turn metadata are stored.
export const groupWordChains = table('group_word_chains', {
  chatId: integer('chat_id').primaryKey(),
  currentWord: text('current_word').notNull(),
  usedWords: text('used_words').notNull().default('[]'),
  lastUserId: integer('last_user_id').notNull(),
  promptMessageId: integer('prompt_message_id').notNull().default(0),
  turnCount: integer('turn_count').notNull().default(0),
  updatedAt: integer('updated_at').notNull(),
});


// Warning counters are scoped to one member in one group.
export const groupWarnings = table('group_warnings', {
  key: text('key').primaryKey(),
  chatId: integer('chat_id').notNull(),
  userId: integer('user_id').notNull(),
  firstName: text('first_name').notNull(),
  count: integer('count').notNull().default(0),
  updatedAt: integer('updated_at').notNull(),
}, (t) => ({ groupUserIdx: index('idx_group_warnings_chat_user').on(t.chatId, t.userId) }));


// One active multi-stage strategic game per group. Votes are per-stage user choices.
export const groupGames = table('group_games', {
  chatId: integer('chat_id').primaryKey(),
  state: text('state').notNull(),
  updatedAt: integer('updated_at').notNull(),
});
