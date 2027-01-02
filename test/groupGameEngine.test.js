import test from 'node:test';
import assert from 'node:assert/strict';
import { gameDefinition, startGroupGame, castGroupGameVote, resolveGroupGameStage, renderGroupGame, shouldStartAutomaticGame } from '../tgcloud/lib/groupGameEngine.js';

test('four complex group games are translated and have three decision stages', () => {
  for (const language of ['uz', 'ru', 'en']) {
    for (const kind of ['detective', 'roles', 'survival', 'teams']) {
      const definition = gameDefinition(language, kind);
      assert.ok(definition?.title);
      assert.equal(definition.stages.length, 3);
      assert.ok(definition.stages.every((stage) => stage.options.length === 3));
    }
  }
});

test('game stages require two distinct voters and advance through three rounds', () => {
  let state = startGroupGame('uz', 'detective');
  assert.ok(state);
  state = castGroupGameVote(state, 100, 0);
  assert.equal(resolveGroupGameStage(state), null);
  state = castGroupGameVote(state, 200, 2);
  state = resolveGroupGameStage(state);
  assert.equal(state.stage, 1);
  assert.deepEqual(state.path, [1]);
  state = castGroupGameVote(state, 100, 1);
  state = castGroupGameVote(state, 200, 1);
  state = resolveGroupGameStage(state);
  assert.equal(state.stage, 2);
  state = castGroupGameVote(state, 100, 2);
  state = castGroupGameVote(state, 200, 0);
  state = resolveGroupGameStage(state);
  assert.equal(state.status, 'finished');
  assert.equal(state.path.length, 3);
  assert.match(renderGroupGame('uz', state).text, /O‘yin yakunlandi/);
});

test('a voter can change their vote and a tied stage selects the compromise option', () => {
  let state = startGroupGame('en', 'roles');
  state = castGroupGameVote(state, 1, 0);
  state = castGroupGameVote(state, 1, 2);
  state = castGroupGameVote(state, 2, 0);
  state = castGroupGameVote(state, 3, 1);
  state = resolveGroupGameStage(state);
  assert.equal(state.path[0], 1);
  assert.equal(state.stage, 1);
});

test('rendered stage controls use compact callback data', () => {
  const state = startGroupGame('ru', 'survival');
  const view = renderGroupGame('ru', state);
  assert.equal(view.keyboard.length, 3);
  assert.ok(view.keyboard.flat().every(button => !button.callback_data.startsWith('story:start:') && !button.callback_data.startsWith('story:resolve:')));
  for (const row of view.keyboard) {
    for (const button of row) assert.ok(button.callback_data.length <= 64);
  }
});

test('automatic games are due every 30 minutes without replacing a fresh game', () => {
  assert.equal(shouldStartAutomaticGame(1000, 1000 + 1799), false);
  assert.equal(shouldStartAutomaticGame(1000, 1000 + 1800), true);
  assert.equal(shouldStartAutomaticGame(1000, 1000 + 1800, { status: 'active', startedAt: 1700, updatedAt: 2800 }), false);
  assert.equal(shouldStartAutomaticGame(1000, 1000 + 3600, { status: 'active', startedAt: 1000, updatedAt: 3500 }), true);
  assert.equal(shouldStartAutomaticGame(1000, 1000 + 3600, { status: 'active', updatedAt: 1000 }), true);
  assert.equal(shouldStartAutomaticGame(1000, 1000 + 3600, { status: 'finished', updatedAt: 3500 }), true);
});
