import test from 'node:test';
import assert from 'node:assert/strict';
import { quizQuestion } from '../tgcloud/lib/quiz.js';

test('quiz returns a localized question with four options and valid answer', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const item = quizQuestion(language, 12345);
    assert.equal(typeof item.question, 'string');
    assert.equal(item.options.length, 4);
    assert.ok(item.correct >= 0 && item.correct < item.options.length);
    assert.equal(typeof item.explanation, 'string');
  }
});

test('quiz selection is deterministic and falls back to Uzbek', () => {
  assert.deepEqual(quizQuestion('uz', 10), quizQuestion('uz', 10));
  assert.deepEqual(quizQuestion('unknown', 10), quizQuestion('uz', 10));
});

test('each language has ten distinct quiz questions', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const questions = Array.from({ length: 10 }, (_, seed) => quizQuestion(language, seed).question);
    assert.equal(new Set(questions).size, 10);
  }
});
