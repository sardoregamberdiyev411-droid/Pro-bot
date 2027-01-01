import test from 'node:test';
import assert from 'node:assert/strict';
import { formatGroupActivity } from '../tgcloud/lib/groupActivity.js';

test('formats member activity in rank order with real line breaks', () => {
  assert.equal(formatGroupActivity([
    { firstName: 'Ali', messagesCount: 12 },
    { firstName: 'Vali', messagesCount: 7 },
  ]), '1. Ali: 12\\n2. Vali: 7');
});

test('limits output to ten members', () => {
  const members = Array.from({ length: 12 }, (_, i) => ({ firstName: `User${i}`, messagesCount: i }));
  assert.equal(formatGroupActivity(members).split('\\n').length, 10);
});

test('sanitizes names and invalid counters', () => {
  assert.equal(formatGroupActivity([{ firstName: 'A\\nB', messagesCount: -4 }]), '1. A B: 0');
});
