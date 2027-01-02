import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyDebate } from '../tgcloud/lib/debate.js';

test('daily debate is stable for a given language and day', () => {
  assert.deepEqual(dailyDebate('uz', 123), dailyDebate('uz', 123));
});

test('all supported languages return complete debate sides', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const debate = dailyDebate(language, 2);
    assert.ok(debate.topic.length > 0);
    assert.ok(debate.left.length > 0);
    assert.ok(debate.right.length > 0);
    assert.notEqual(debate.left, debate.right);
  }
});

test('unknown language falls back to Uzbek', () => {
  assert.deepEqual(dailyDebate('xx', 4), dailyDebate('uz', 4));
});

test('each language has ten distinct debate topics', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const topics = Array.from({ length: 10 }, (_, seed) => dailyDebate(language, seed).topic);
    assert.equal(new Set(topics).size, 10);
  }
});
