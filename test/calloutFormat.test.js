import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCalloutBatch, splitCalloutBatches } from '../tgcloud/lib/calloutFormat.js';

test('callout mentions are split into batches of five', () => {
  const members = Array.from({ length: 12 }, (_, index) => ({ userId: index + 1, firstName: `A’zo ${index + 1}` }));
  const batches = splitCalloutBatches(members);
  assert.deepEqual(batches.map(batch => batch.length), [5, 5, 2]);
});

test('callout batch creates clickable Telegram text mentions with correct UTF-16 offsets', () => {
  const result = buildCalloutBatch([
    { userId: 101, firstName: 'Ali' },
    { userId: 102, firstName: '😀 Sardor' },
  ]);
  assert.equal(result.entities.length, 2);
  for (const entity of result.entities) {
    assert.equal(entity.type, 'text_mention');
    assert.equal(result.text.slice(entity.offset, entity.offset + entity.length).length, entity.length);
  }
  assert.deepEqual(result.entities.map(entity => entity.user.id), [101, 102]);
  assert.equal(result.entities[1].user.first_name, '😀 Sardor');
  assert.equal(result.entities[0].user.is_bot, false);
});

test('callout batch never exceeds five mentions', () => {
  const members = Array.from({ length: 8 }, (_, index) => ({ userId: index + 1, firstName: `User ${index + 1}` }));
  assert.equal(buildCalloutBatch(members).entities.length, 5);
});
