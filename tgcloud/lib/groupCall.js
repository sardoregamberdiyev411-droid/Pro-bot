import { api, db } from 'sdk';
import { eq, sql } from 'sdk/db';
import { users, groupMembers, groupRateLimits } from '../schema.js';
import { splitCalloutBatches, buildCalloutBatch } from './calloutFormat.js';

const CALLOUT_COOLDOWN_SECONDS = 30 * 60;
const ONLINE_PROXY_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_CALLOUT_MEMBERS = 100;

export async function callGroupMembers(chatId, mode = 'all') {
  if (!['all', 'active'].includes(mode)) throw new TypeError('Unknown callout mode');
  const now = Math.floor(Date.now() / 1000);
  const cooldownKey = `callout:${chatId}:${mode}`;
  const previous = await db.select().from(groupRateLimits).where(eq(groupRateLimits.key, cooldownKey)).get();
  if (previous?.lastWarningAt && now - previous.lastWarningAt < CALLOUT_COOLDOWN_SECONDS) {
    return { ok: false, reason: 'cooldown', remainingSeconds: CALLOUT_COOLDOWN_SECONDS - (now - previous.lastWarningAt) };
  }

  const tracked = await db.select().from(groupMembers)
    .where(eq(groupMembers.chatId, chatId))
    .orderBy(sql`${groupMembers.lastSeenAt} DESC`)
    .limit(500)
    .all();
  const activeCutoff = Date.now() - ONLINE_PROXY_WINDOW_MS;
  const eligible = [];
  for (const member of tracked) {
    const seenAt = member.lastSeenAt ? new Date(member.lastSeenAt).getTime() : 0;
    if (mode === 'active' && (!seenAt || seenAt < activeCutoff)) continue;
    const profile = await db.select({ calloutOptOut: users.calloutOptOut })
      .from(users).where(eq(users.tgId, member.userId)).get();
    if (profile?.calloutOptOut === 1) continue;
    eligible.push({ userId: member.userId, firstName: member.firstName });
    if (eligible.length >= MAX_CALLOUT_MEMBERS) break;
  }
  if (!eligible.length) return { ok: false, reason: 'empty' };

  await db.insert(groupRateLimits).values({
    key: cooldownKey, windowStartedAt: now, messageCount: 0, lastWarningAt: now, warningCount: 0,
  }).onConflictDoUpdate({
    target: groupRateLimits.key,
    set: { windowStartedAt: now, lastWarningAt: now },
  }).run();

  let sent = 0;
  const batches = splitCalloutBatches(eligible);
  for (const batch of batches) {
    const message = buildCalloutBatch(batch);
    try {
      await api.sendMessage({ chat_id: chatId, text: message.text, entities: message.entities });
      sent += batch.length;
    } catch {
      return { ok: false, reason: 'partial', sent, total: eligible.length };
    }
  }
  return { ok: true, sent, total: eligible.length, messages: batches.length };
}
