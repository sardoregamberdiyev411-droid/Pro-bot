import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectSpam } from '../tgcloud/lib/spamGuard.js';

test('ordinary conversation is not flagged', () => {
  assert.equal(inspectSpam('Bugun hammaga salom!').suspicious, false);
});

test('flags repeated-word flooding', () => {
  const result = inspectSpam('salom '.repeat(11));
  assert.equal(result.suspicious, true);
  assert.ok(result.reasons.includes('repeated_text'));
});

test('flags excessive links and mentions', () => {
  assert.ok(inspectSpam('https://a.test https://b.test https://c.test https://d.test https://e.test').reasons.includes('link_flood'));
  assert.ok(inspectSpam(Array.from({ length: 12 }, (_, i) => `@person_${i}`).join(' ')).reasons.includes('mention_flood'));
});

test('recognizes Telegram links and plain domains as links without flagging email addresses', () => {
  assert.ok(inspectSpam('t.me/example ' .repeat(5)).reasons.includes('link_flood'));
  assert.ok(inspectSpam('example.com '.repeat(5)).reasons.includes('link_flood'));
  assert.equal(inspectSpam('person@example.com '.repeat(5)).suspicious, false);
});

test('flags extreme repeated characters and oversized messages', () => {
  assert.ok(inspectSpam('A'.repeat(25)).reasons.includes('character_flood'));
  assert.ok(inspectSpam('x'.repeat(4000)).reasons.includes('oversized_message'));
});

test('does not retain or return the original message', () => {
  const result = inspectSpam('salom '.repeat(11));
  assert.deepEqual(Object.keys(result).sort(), ['reasons', 'suspicious']);
});
