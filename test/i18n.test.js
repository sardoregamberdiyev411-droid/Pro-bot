import test from 'node:test';
import assert from 'node:assert/strict';
import { languageOf, t } from '../tgcloud/lib/i18n.js';

test('unsupported language falls back to Uzbek', () => {
  assert.equal(languageOf('de'), 'uz');
});

test('help exposes group commands in all supported languages', () => {
  for (const lang of ['uz', 'ru', 'en']) {
    assert.match(t(lang, 'help'), /📌/);
    assert.match(t(lang, 'helpCommands'), /qoidalar|pravila|rules/);
    assert.doesNotMatch(t(lang, 'help'), /\/admin/);
    assert.doesNotMatch(t(lang, 'help'), /\/events/);
  }
});

test('group rules are localized and discourage harassment', () => {
  assert.match(t('uz', 'rules'), /ta’qib/);
  assert.match(t('ru', 'rules'), /травлю/);
  assert.match(t('en', 'rules'), /harassment/);
});

test('welcome text uses the selected language', () => {
  assert.match(t('uz', 'welcome', 'Ali'), /Xush kelibsiz, Ali/);
  assert.match(t('ru', 'welcome', 'Alex'), /Добро пожаловать, Alex/);
  assert.match(t('en', 'welcome', 'Sam'), /Welcome, Sam/);
});

test('admin statistics include activity and language breakdown in all languages', () => {
  const sample = { users: 20, groups: 3, messages: 450, active7d: 12, inactive30d: 2, uz: 10, ru: 6, en: 4 };
  for (const lang of ['uz', 'ru', 'en']) {
    const output = t(lang, 'stats', sample);
    assert.match(output, /20/);
    assert.match(output, /450/);
    assert.match(output, /12/);
    assert.match(output, /2/);
    assert.match(output, /10/);
    assert.match(output, /6/);
    assert.match(output, /4/);
  }
});


test('group admin panel describes button-based event controls', () => {
  for (const lang of ['uz', 'ru', 'en']) {
    const panel = t(lang, 'groupAdminPanel', lang, 'ON', 'OFF');
    assert.doesNotMatch(panel, /\/events/);
  }
});


test('group statistics include the three most active members', () => {
  for (const lang of ['uz', 'ru', 'en']) {
    const output = t(lang, 'statsGroup', 14, 280, '1. Ali — 70\\n2. Vali — 55\\n3. Salim — 40');
    assert.match(output, /14/);
    assert.match(output, /280/);
    assert.match(output, /Ali/);
    assert.match(output, /Vali/);
    assert.match(output, /Salim/);
  }
});
