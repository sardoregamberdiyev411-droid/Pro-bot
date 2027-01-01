import test from 'node:test';
import assert from 'node:assert/strict';
import { isModerationEnabled, isGroupAdministrator } from '../tgcloud/lib/moderation.js';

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
