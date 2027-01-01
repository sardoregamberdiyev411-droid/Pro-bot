import test from 'node:test';
import assert from 'node:assert/strict';
import { addWordToHistory, dailyStartWord, hasWordBeenUsed, normalizeWord, requiredFirstLetter, validateNextWord } from '../tgcloud/lib/wordChain.js';

test('daily start word is stable and falls back to Uzbek', () => {
  assert.equal(dailyStartWord('uz', 4), dailyStartWord('uz', 4));
  assert.equal(typeof dailyStartWord('xx', 1), 'string');
});

test('normalization accepts one plain word only', () => {
  assert.equal(normalizeWord('Kitob'), 'kitob');
  assert.equal(normalizeWord('ikki so‘z'), null);
  assert.equal(normalizeWord('salom!'), null);
});

test('next word must start with previous final letter', () => {
  assert.deepEqual(validateNextWord('kitob', 'bahor'), { valid: true, word: 'bahor', required: 'b' });
  assert.equal(validateNextWord('kitob', 'daraxt').valid, false);
});

test('Russian soft sign uses the preceding letter', () => {
  assert.equal(requiredFirstLetter('словарь'), 'р');
});

test('used words are tracked case-insensitively and history is bounded', () => {
  const history = addWordToHistory(['kitob'], 'Bahor');
  assert.equal(hasWordBeenUsed(history, 'BAHOR'), true);
  assert.equal(hasWordBeenUsed(history, 'daraxt'), false);
  assert.equal(addWordToHistory(null, 'salom').length, 1);
  assert.equal(addWordToHistory(Array.from({ length: 100 }, (_, i) => String(i)), 'new').length, 100);
});
