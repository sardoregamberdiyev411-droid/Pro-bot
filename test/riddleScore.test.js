import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldAwardRiddlePoint } from '../tgcloud/lib/riddleScore.js';

test('a player earns at most one point per group riddle day', () => {
  assert.equal(shouldAwardRiddlePoint(null, '2027-01-01'), true);
  assert.equal(shouldAwardRiddlePoint({ lastSolvedDay: '2026-12-31' }, '2027-01-01'), true);
  assert.equal(shouldAwardRiddlePoint({ lastSolvedDay: '2027-01-01' }, '2027-01-01'), false);
});

test('the daily score rule is isolated per player record', () => {
  const playerA = { lastSolvedDay: '2027-01-01' };
  const playerB = { lastSolvedDay: '2026-12-31' };
  assert.equal(shouldAwardRiddlePoint(playerA, '2027-01-01'), false);
  assert.equal(shouldAwardRiddlePoint(playerB, '2027-01-01'), true);
});
