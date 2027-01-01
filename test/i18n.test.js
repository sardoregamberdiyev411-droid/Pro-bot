import test from 'node:test';
import assert from 'node:assert/strict';
import { languageOf, t } from '../tgcloud/lib/i18n.js';

test('unsupported language falls back to Uzbek', () => {
  assert.equal(languageOf('de'), 'uz');
});

test('help exposes group commands in all supported languages', () => {
  for (const lang of ['uz', 'ru', 'en']) {
    assert.match(t(lang, 'help'), /pulse/);
    assert.match(t(lang, 'help'), /rules/);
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
