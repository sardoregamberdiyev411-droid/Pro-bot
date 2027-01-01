import test from 'node:test';
import assert from 'node:assert/strict';
import { addressedReply, classifyTone } from '../tgcloud/lib/groupConversation.js';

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

test('detects playful and serious tone without retaining message text', () => {
  assert.equal(classifyTone('Bu juda kulgili 😂'), 'playful');
  assert.equal(classifyTone('Bu muhim masala'), 'serious');
  assert.equal(classifyTone('Bugun uchrashamiz'), 'neutral');
});

test('changes response style based on current message tone', () => {
  assert.match(addressedReply({ ...base, text: '@pro_example_bot 😂😂', language: 'uz' }), /Hazilni tushundim/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot bu jiddiy muammo', language: 'uz' }), /hazilsiz yondashaman/);
});


test('matches a complete bot username with punctuation boundaries', () => {
  assert.match(addressedReply({ ...base, text: '(@pro_example_bot), salom', language: 'uz' }), /Ha,/);
  assert.equal(addressedReply({ ...base, text: '@pro_example_bot_extra salom', language: 'uz' }), null);
});

test('does not treat an email or URL substring as a bot mention', () => {
  assert.equal(addressedReply({ ...base, text: 'mail@pro_example_bot salom', language: 'uz' }), null);
  assert.equal(addressedReply({ ...base, text: 'https://site.test/@pro_example_bot salom', language: 'uz' }), null);
});

test('accepts Telegram mention entities and safely handles missing entities', () => {
  const text = 'Salom, @pro_example_bot!';
  const offset = text.indexOf('@');
  assert.match(addressedReply({
    ...base,
    text,
    mentionEntities: [{ type: 'mention', offset, length: '@pro_example_bot'.length }],
    language: 'uz'
  }), /Ha,/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot salom', mentionEntities: null }), /Ha,/);
});

test('recognizes conversational check-ins, agreement, disagreement and farewells', () => {
  assert.match(addressedReply({ ...base, text: '@pro_example_bot qalaysan?', language: 'uz' }), /guruhdagi vaziyatni kuzatyapman/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot qo‘shilaman', language: 'uz' }), /[Bb]oshqa qarash/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot qo‘shilmayman', language: 'uz' }), /Dalil bilan/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot xayr', language: 'uz' }), /Ko‘rishguncha/);
});

test('supports conversational intents in Russian and English', () => {
  assert.match(addressedReply({ ...base, text: '@pro_example_bot как дела?', language: 'ru' }), /слежу за беседой/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot I disagree', language: 'en' }), /another perspective/);
  assert.match(addressedReply({ ...base, text: '@pro_example_bot see you', language: 'en' }), /See you/);
});

test('challenge replies stay neutral and do not target group members', () => {
  assert.match(addressedReply({ ...base, text: '@pro_example_bot isbotla', language: 'uz' }), /baholash mezoni hammaga bir xil/);
});


test('adapts neutral replies to aggregate member conversation style', () => {
  const playful = addressedReply({
    ...base, text: '@pro_example_bot davom etamiz', language: 'uz',
    styleProfile: { messagesCount: 12, playfulCount: 5, questionCount: 1, emojiCount: 5, shortCount: 4 },
  });
  assert.match(playful, /Hazilni tushundim/);

  const questioner = addressedReply({
    ...base, text: '@pro_example_bot davom etamiz', language: 'uz',
    styleProfile: { messagesCount: 12, playfulCount: 1, questionCount: 5, emojiCount: 0, shortCount: 2 },
  });
  assert.match(questioner, /Savolni tashlang/);

  const concise = addressedReply({
    ...base, text: '@pro_example_bot davom etamiz', language: 'uz',
    styleProfile: { messagesCount: 12, playfulCount: 0, questionCount: 0, emojiCount: 0, shortCount: 9 },
  });
  assert.match(concise, /Qisqa javob/);
});
