import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyGroupChallenge } from '../tgcloud/lib/groupChallenge.js';

test('returns a stable challenge for the same day and language', () => {
  assert.deepEqual(dailyGroupChallenge('uz', 42), dailyGroupChallenge('uz', 42));
});

test('supports all three languages with three poll options', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const challenge = dailyGroupChallenge(language, 1);
    assert.ok(challenge.intro.length > 0);
    assert.ok(challenge.question.length > 0);
    assert.equal(challenge.options.length, 3);
    assert.ok(challenge.options.every((option) => typeof option === 'string' && option.length > 0));
  }
});

test('unknown language safely falls back to Uzbek', () => {
  assert.deepEqual(dailyGroupChallenge('xx', 2), dailyGroupChallenge('uz', 2));
});

test('returns a fresh options array', () => {
  const first = dailyGroupChallenge('en', 3);
  first.options.push('unexpected');
  assert.equal(dailyGroupChallenge('en', 3).options.length, 3);
});

test('each language has eight distinct team challenges', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const questions = Array.from({ length: 8 }, (_, seed) => dailyGroupChallenge(language, seed).question);
    assert.equal(new Set(questions).size, 8);
  }
});
