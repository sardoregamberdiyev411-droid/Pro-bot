import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyJoke } from '../tgcloud/lib/jokes.js';

test('daily jokes are localized and deterministic', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const joke = dailyJoke(language, 3);
    assert.equal(typeof joke, 'string');
    assert.ok(joke.length > 10);
    assert.equal(joke, dailyJoke(language, 3));
  }
});

test('unknown languages fall back to Uzbek', () => {
  assert.equal(dailyJoke('xx', 2), dailyJoke('uz', 2));
});

test('different day seeds rotate the joke set', () => {
  assert.notEqual(dailyJoke('uz', 0), dailyJoke('uz', 1));
});
