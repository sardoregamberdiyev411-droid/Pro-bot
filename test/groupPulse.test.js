import test from 'node:test';
import assert from 'node:assert/strict';
import { groupPulse } from '../tgcloud/lib/groupPulse.js';

test('low daily activity gets a quiet-group response', () => {
  assert.match(groupPulse('uz', 2), /faollik hozircha past/);
});

test('moderate daily activity gets an active response', () => {
  assert.match(groupPulse('uz', 5), /suhbat jonli/);
});

test('high daily activity gets a high-volume response', () => {
  assert.match(groupPulse('ru', 25), /сообщений уже много/);
});

test('unknown language safely falls back to Uzbek', () => {
  assert.match(groupPulse('xx', 10), /suhbat jonli/);
});

test('activity thresholds are stable at their boundaries', () => {
  assert.match(groupPulse('en', 4), /quiet today/);
  assert.match(groupPulse('en', 24), /lively day/);
  assert.match(groupPulse('en', 25), /many messages today/);
});
