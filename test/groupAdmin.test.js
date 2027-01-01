import test from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../tgcloud/lib/i18n.js';

test('group administration controls are translated in every supported language', () => {
  for (const language of ['uz', 'ru', 'en']) {
    assert.match(t(language, 'help'), /groupadmin/);
    assert.match(t(language, 'help'), /grouplang/);
    assert.match(t(language, 'help'), /events/);
    assert.match(t(language, 'groupAdminPanel', 'uz', 'ON', 'ON'), /group management|guruh boshqaruvi|управление группой/i);
    assert.ok(t(language, 'groupAdminOnly'));
    assert.ok(t(language, 'warnUsage'));
    assert.ok(t(language, 'muteUsage'));
    assert.ok(t(language, 'eventsEnabled'));
    assert.ok(t(language, 'eventsDisabled'));
  }
});
