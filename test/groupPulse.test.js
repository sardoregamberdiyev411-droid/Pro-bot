import test from 'node:test';
import assert from 'node:assert/strict';
import { groupPulse } from '../tgcloud/lib/groupPulse.js';

test('group pulse selects a low-activity line', () => {
  assert.match(groupPulse('uz', 2), /umumiy faollik/);
});

test('group pulse selects an active line', () => {
  assert.match(groupPulse('ru', 30), /много сообщений/);
});

test('unknown language safely falls back to Uzbek', () => {
  assert.match(groupPulse('xx', 10), /Guruhda faollik/);
});
