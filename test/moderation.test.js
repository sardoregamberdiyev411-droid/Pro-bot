import test from 'node:test';
import assert from 'node:assert/strict';
import { isModerationEnabled, isGroupAdministrator, AUTO_MUTE_THRESHOLD, AUTO_MUTE_DURATION_SECONDS, nextAutomaticWarningCount, shouldApplyAutomaticMute } from '../tgcloud/lib/moderation.js';

test('moderation defaults to enabled when no setting exists', () => {
  assert.equal(isModerationEnabled(undefined), true);
  assert.equal(isModerationEnabled(null), true);
});

test('moderation can be disabled explicitly', () => {
  assert.equal(isModerationEnabled({ moderationEnabled: 0 }), false);
  assert.equal(isModerationEnabled({ moderationEnabled: 1 }), true);
});

test('only group creators and administrators can change settings', () => {
  assert.equal(isGroupAdministrator({ status: 'creator' }), true);
  assert.equal(isGroupAdministrator({ status: 'administrator' }), true);
  assert.equal(isGroupAdministrator({ status: 'member' }), false);
  assert.equal(isGroupAdministrator(null), false);
});

test('automatic restriction requires three warnings within a rolling 24-hour window', () => {
  const now = 200000;
  assert.equal(nextAutomaticWarningCount({ warningCount: 1, lastWarningAt: now - 3600 }, now), 2);
  assert.equal(nextAutomaticWarningCount({ warningCount: 2, lastWarningAt: now - 86400 }, now), 3);
  assert.equal(nextAutomaticWarningCount({ warningCount: 2, lastWarningAt: now - 86401 }, now), 1);
  assert.equal(nextAutomaticWarningCount(null, now), 1);
  assert.equal(AUTO_MUTE_THRESHOLD, 3);
  assert.equal(AUTO_MUTE_DURATION_SECONDS, 600);
  assert.equal(shouldApplyAutomaticMute({ autoMuteEnabled: 1 }, 2), false);
  assert.equal(shouldApplyAutomaticMute({ autoMuteEnabled: 1 }, 3), true);
  assert.equal(shouldApplyAutomaticMute({ autoMuteEnabled: 0 }, 3), false);
});
