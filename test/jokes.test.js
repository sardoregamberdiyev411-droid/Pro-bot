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

test('each language has ten distinct original jokes', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const jokes = Array.from({ length: 10 }, (_, seed) => dailyJoke(language, seed));
    assert.equal(new Set(jokes).size, 10);
  }
});
