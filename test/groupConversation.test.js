import test from 'node:test';
import assert from 'node:assert/strict';
import { addressedReply } from '../tgcloud/lib/groupConversation.js';

const base = { botUsername: 'pro_example_bot' };

test('ignores ordinary group messages not addressed to the bot', () => {
  assert.equal(addressedReply({ ...base, text: 'Bugun havo yaxshi' }), null);
});

test('responds to an explicit bot mention in Uzbek', () => {
  assert.match(addressedReply({ ...base, text: '@pro_example_bot salom', language: 'uz', firstName: 'Ali' }), /Ha, Ali/);
});

test('responds to a reply directed at the bot', () => {
  assert.match(addressedReply({ ...base, text: 'Qanday ishlaydi?', replyToBot: true, language: 'uz' }), /Savolni tashlang/);
});

test('uses Russian and English response packs', () => {
  assert.match(addressedReply({ ...base, text: '@pro_example_bot привет', language: 'ru' }), /слушаю/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot hello', language: 'en' }), /I'm listening/);
});

test('does not respond when bot username is not configured', () => {
  assert.equal(addressedReply({ text: '@pro_example_bot salom', language: 'uz' }), null);
});
