import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyRiddle, isRiddleAnswer } from '../tgcloud/lib/riddle.js';

test('daily riddles are localized and contain answer variants', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const item = dailyRiddle(language, 7);
    assert.equal(typeof item.question, 'string');
    assert.ok(item.answers.length > 0);
    assert.equal(typeof item.displayAnswer, 'string');
  }
});

test('riddle answers ignore case, spaces and punctuation', () => {
  const item = dailyRiddle('uz', 0);
  assert.equal(isRiddleAnswer('VAQT!', { answers: ['vaqt'] }), true);
  assert.equal(isRiddleAnswer('noto‘g‘ri', item), false);
});

test('unknown language falls back to Uzbek and selection is deterministic', () => {
  assert.deepEqual(dailyRiddle('xx', 2), dailyRiddle('uz', 2));
});

test('each language has a ten-riddle bank with distinct selections', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const questions = Array.from({ length: 10 }, (_, seed) => dailyRiddle(language, seed).question);
    assert.equal(new Set(questions).size, 10);
  }
});
