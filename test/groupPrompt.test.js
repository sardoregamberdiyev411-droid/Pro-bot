import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyGroupPrompt } from '../tgcloud/lib/groupPrompt.js';

test('daily group prompt is localized and has two choices', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const prompt = dailyGroupPrompt(language, 100);
    assert.equal(typeof prompt.question, 'string');
    assert.equal(prompt.options.length, 2);
    assert.ok(prompt.options.every((option) => typeof option === 'string'));
  }
});

test('daily group prompt is deterministic and defaults to Uzbek', () => {
  assert.deepEqual(dailyGroupPrompt('uz', 3), dailyGroupPrompt('uz', 3));
  assert.deepEqual(dailyGroupPrompt('xx', 3), dailyGroupPrompt('uz', 3));
});

test('each language has eight distinct group discussion prompts', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const questions = Array.from({ length: 8 }, (_, seed) => dailyGroupPrompt(language, seed).question);
    assert.equal(new Set(questions).size, 8);
  }
});
