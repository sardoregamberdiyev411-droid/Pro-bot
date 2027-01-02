import test from 'node:test';
import assert from 'node:assert/strict';
import { commandsForLanguage } from '../tgcloud/lib/commandMenu.js';
import { normalizeCommand } from '../tgcloud/lib/localizedCommands.js';

test('each language has a complete, valid Telegram command menu', () => {
  for (const language of ['uz', 'ru', 'en']) {
    const commands = commandsForLanguage(language);
    assert.ok(commands.length >= 10);
    assert.ok(commands.length <= 100);
    for (const item of commands) {
      assert.match(item.command, /^[a-z0-9_]{1,32}$/);
      assert.ok(item.description.length > 0 && item.description.length <= 256);
    }
  }
});

test('localized automatic-game commands map to the working events handler', () => {
  assert.equal(normalizeCommand('/avtooyin', 'uz'), '/events');
  assert.equal(normalizeCommand('/avtoigry', 'ru'), '/events');
  assert.equal(normalizeCommand('/autogames', 'en'), '/events');
});

test('privileged group and owner commands are not exposed in public command menus', () => {
  const forbidden = new Set([
    'guruhadmin', 'groupadmin', 'upravlenie', 'guruh_tili', 'grouplanguage',
    'avtooyin', 'avtoigry', 'autogames', 'moderatsiya', 'moder_vkl',
    'moder_vykl', 'moderation', 'moderationon', 'moderationoff',
    'ogohlantir', 'ogohlantirishlar', 'pred', 'predy', 'warn', 'warnings',
    'ochir', 'udalit', 'delete', 'chekla', 'mut', 'restrict', 'admin',
  ]);
  for (const language of ['uz', 'ru', 'en']) {
    for (const item of commandsForLanguage(language)) {
      assert.equal(forbidden.has(item.command), false, `unexpected public command: /${item.command}`);
    }
  }
});
