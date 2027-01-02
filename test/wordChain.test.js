import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeWord, requiredFirstLetter, validateNextWord,
  dailyStartWord, hasWordBeenUsed, addWordToHistory, isExpectedWordChainReply,
} from '../tgcloud/lib/wordChain.js';

test('word normalization accepts Uzbek apostrophe variants', () => {
  assert.equal(normalizeWord('O‘zbekiston'), "o'zbekiston");
  assert.equal(normalizeWord("O'zbekiston"), "o'zbekiston");
  assert.equal(normalizeWord('G‘alaba'), "g'alaba");
  assert.equal(normalizeWord('ikki so‘z'), null);
  assert.equal(normalizeWord('so‘z!'), null);
});

test('required next letter uses the final actual letter, not an apostrophe', () => {
  assert.equal(requiredFirstLetter('o‘zbek'), 'k');
  assert.equal(requiredFirstLetter('g‘isht'), 't');
  assert.equal(requiredFirstLetter('город'), 'д');
  assert.equal(requiredFirstLetter('соль', 'ru'), 'л');
  assert.equal(requiredFirstLetter('qush', 'uz'), 'sh');
  assert.equal(requiredFirstLetter('qoch', 'uz'), 'ch');
  assert.equal(requiredFirstLetter('tog‘', 'uz'), "g'");
});

test('next word validation normalizes apostrophe variants and checks the chain', () => {
  assert.deepEqual(validateNextWord('kitob', 'Bahor'), { valid: true, word: 'bahor', required: 'b' });
  assert.deepEqual(validateNextWord('kitob', 'Baliq'), { valid: true, word: 'baliq', required: 'b' });
  assert.deepEqual(validateNextWord('daraxt', 'Tog‘'), { valid: true, word: "tog'", required: 't' });
  assert.deepEqual(validateNextWord('tog‘', 'G‘alaba'), { valid: true, word: "g'alaba", required: "g'" });
  assert.equal(validateNextWord('bahor', 'kitob').valid, false);
  assert.deepEqual(validateNextWord('соль', 'лес', 'ru'), { valid: true, word: 'лес', required: 'л' });
});

test('daily start words are deterministic and history prevents repeats', () => {
  assert.equal(dailyStartWord('uz', 0), 'kitob');
  assert.equal(dailyStartWord('uz', 0), 'kitob');
  const history = addWordToHistory(['kitob'], 'O‘zbekiston');
  assert.equal(hasWordBeenUsed(history, "o'zbekiston"), true);
  assert.equal(hasWordBeenUsed(["o‘zbekiston"], "o'zbekiston"), true);
  assert.equal(hasWordBeenUsed(history, 'daraxt'), false);
});

test('word-chain replies must target the exact current bot prompt message', () => {
  const game = { promptMessageId: 12345 };
  assert.equal(isExpectedWordChainReply(game, 12345), true);
  assert.equal(isExpectedWordChainReply(game, 12346), false);
  assert.equal(isExpectedWordChainReply({ promptMessageId: 0 }, 12345), false);
  assert.equal(isExpectedWordChainReply(null, 12345), false);
});

test('each language has ten distinct starting words', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const words = Array.from({ length: 10 }, (_, seed) => dailyStartWord(language, seed));
    assert.equal(new Set(words).size, 10);
  }
});
