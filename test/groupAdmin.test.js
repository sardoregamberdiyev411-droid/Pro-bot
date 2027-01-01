import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../tgcloud/lib/i18n.js';

test('group administration controls are translated in every supported language', () => {
  for (const language of ['uz', 'ru', 'en']) {
    assert.match(t(language, 'help'), /📌/);
    assert.doesNotMatch(t(language, 'help'), /\/events/);
    assert.match(t(language, 'groupAdminPanel', 'uz', 'ON', 'ON', 'ON'), /group management|guruh boshqaruvi|управление группой/i);
    assert.ok(t(language, 'groupAdminOnly'));
    assert.ok(t(language, 'warnUsage'));
    assert.ok(t(language, 'muteUsage'));
    assert.ok(t(language, 'eventsEnabled'));
    assert.ok(t(language, 'eventsDisabled'));
    assert.ok(t(language, 'eventsOnButton'));
    assert.ok(t(language, 'eventsOffButton'));
    assert.ok(t(language, 'autoMuteOnButton'));
    assert.ok(t(language, 'autoMuteOffButton'));
    assert.match(t(language, 'autoSpamWarning', 2, 3), /2.*3/);
    assert.match(t(language, 'autoMuted', 'Member', 10), /10/);
    assert.doesNotMatch(t(language, 'groupAdminPanel', 'uz', 'ON', 'ON'), /\/events/);
  }
});


test('hidden group message feature is documented in all supported languages', () => {
  for (const language of ['uz', 'ru', 'en']) {
    assert.ok(t(language, 'helpCommands').includes(language === 'uz' ? '/yashirin' : language === 'ru' ? '/sekret' : '/secret'));
    assert.ok(t(language, 'hiddenUsage'));
    assert.ok(t(language, 'hiddenStartSender'));
    assert.ok(t(language, 'hiddenStartRecipient'));
    assert.ok(t(language, 'hiddenDeleteFailed'));
    assert.match(t(language, 'hiddenReceived', 'Member', 'hello'), /hello/);
    assert.match(t(language, 'hiddenSent', 'Member', 'hello'), /hello/);
  }
});


test('interactive menu sections and controls are translated in every language', () => {
  for (const language of ['uz', 'ru', 'en']) {
    for (const key of [
      'menuSettings', 'menuGames', 'menuCommunity', 'menuStats', 'menuHidden',
      'menuHelp', 'settingsTitle', 'gamesInfo', 'communityInfo', 'hiddenMenu',
      'toggleMod', 'toggleEvents', 'toggleAutoMute', 'toggleLinks', 'toggleMentions',
      'gameQuiz', 'gamePoll', 'gameRiddle', 'gameDebate', 'gameChallenge', 'gameJoke', 'gameChain',
    ]) {
      assert.ok(t(language, key), key + ' missing for ' + language);
    }
    assert.match(t(language, 'help'), /📌/);
  }
});
