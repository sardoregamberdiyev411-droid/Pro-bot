const replies = {
  uz: {
    greeting: (name) => 'Ha, ' + name + ', eshitaman. Nima gap?',
    thanks: 'Arzimaydi. Yana xizmatdaman.',
    howAreYou: 'Yaxshi, guruhdagi vaziyatni kuzatyapman. Sizlarda nima yangilik?',
    agree: 'Demak, bu fikrga qo‘shiluvchilar bor. Boshqa qarash ham bormi?',
    disagree: 'Qarama-qarshi fikr ham bo‘lishi mumkin. Dalil bilan gaplashsak, bahs qiziqroq bo‘ladi.',
    challenge: 'Qabul qilindi. Qoidani aniq ayting — baholash mezoni hammaga bir xil bo‘lsin.',
    bye: 'Ko‘rishguncha! Suhbat davom etsa, shu yerdaman.',
    bored: 'Unda guruhdagilar jimlik rekordini yangilamasin — kimda qiziq mavzu bor?',
    question: 'Savolni tashlang, birga aniqlashtiramiz.',
    concise: 'Qisqa javob: tushundim. Davom etamiz.',
    playful: 'Hazilni tushundim. Davomini ham eshitamizmi yoki shu joyida afsona bo‘lib qolsinmi? 😄',
    serious: 'Tushundim. Bu masalaga hazilsiz yondashaman — aniqroq tafsilot bera olasizmi?',
    default: 'Menga murojaat qildingizmi? Gapni davom ettiring, tinglayapman.'
  },
  ru: {
    greeting: (name) => 'Да, ' + name + ', слушаю. Что случилось?',
    thanks: 'Не за что. Обращайтесь.',
    howAreYou: 'Всё в порядке, слежу за беседой. Что нового у вас?',
    agree: 'Похоже, есть согласные. А какие есть другие мнения?',
    disagree: 'Может быть и другая точка зрения. Давайте обсуждать аргументы, а не людей.',
    challenge: 'Вызов принят. Сначала уточним правила и одинаковые условия для всех.',
    bye: 'До встречи! Если разговор продолжится, я здесь.',
    bored: 'Тогда пусть группа прервёт режим тишины — у кого есть интересная тема?',
    question: 'Задавайте вопрос, попробуем разобраться.',
    concise: 'Коротко: понял. Продолжим.',
    playful: 'Шутку понял. Продолжение будет или оставим это легендой? 😄',
    serious: 'Понял. Без шуток: расскажите немного подробнее, чтобы ответить точнее.',
    default: 'Вы ко мне обращаетесь? Продолжайте, я слушаю.'
  },
  en: {
    greeting: (name) => 'Yes, ' + name + ", I'm listening. What's up?",
    thanks: 'You’re welcome. Happy to help.',
    howAreYou: 'Doing fine, keeping up with the chat. What’s new with everyone?',
    agree: 'Looks like some people agree. What are the other viewpoints?',
    disagree: 'There may be another perspective. Let’s discuss the arguments, not the people.',
    challenge: 'Challenge accepted. Let’s make the rules and conditions clear for everyone first.',
    bye: 'See you! I’ll be here if the conversation continues.',
    bored: 'Someone break the silence — who has an interesting topic?',
    question: 'Send the question and we can work through it.',
    concise: 'Short version: understood. Let’s continue.',
    playful: 'Joke received. Is there a sequel, or should this become group lore? 😄',
    serious: 'Understood. I’ll keep it serious — can you share a little more context?',
    default: 'Are you talking to me? Go on, I’m listening.'
  }
};

function hasBotMention(entities = [], text = '', username = '') {
  const target = '@' + username.replace(/^@/, '').toLowerCase();
  if (target === '@') return false;
  const fromEntity = (Array.isArray(entities) ? entities : []).some((entity) => {
    if (entity.type !== 'mention') return false;
    return text.slice(entity.offset, entity.offset + entity.length).toLowerCase() === target;
  });
  if (fromEntity) return true;

  const lower = text.toLowerCase();
  let index = lower.indexOf(target);
  while (index >= 0) {
    const before = index === 0 ? '' : lower[index - 1];
    const after = lower[index + target.length] || '';
    const leftBoundary = !before || /[\s([{]/u.test(before);
    const rightBoundary = !after || /[\s.,!?;:)}\]]/u.test(after);
    if (leftBoundary && rightBoundary) return true;
    index = lower.indexOf(target, index + 1);
  }
  return false;
}

export function classifyTone(text = '') {
  const value = text.toLowerCase();
  if (/(jiddiy|muhim|shoshilinch|muammo|xavotir|серьёзно|важно|срочно|проблема|serious|urgent|important|problem)/u.test(value)) return 'serious';
  if (/(😂|🤣|😅|😆|ахаха|хаха|лол|haha|lol|lmao|hazil|прикол|joke)/u.test(value)) return 'playful';
  return 'neutral';
}

export function addressedReply({ text, language = 'uz', botUsername, replyToBot = false, mentionEntities = [], firstName = 'do‘st', styleProfile = null }) {
  if (!text || !botUsername) return null;
  if (!replyToBot && !hasBotMention(mentionEntities, text, botUsername)) return null;

  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const pack = replies[lang];
  const normalized = text.toLowerCase();

  if (/(salom|assalom|привет|здравствуй|hello|hi)\b/u.test(normalized)) return pack.greeting(firstName);
  if (/(rahmat|tashakkur|спасибо|благодарю|thanks|thank you)\b/u.test(normalized)) return pack.thanks;
  if (/(qalaysan|qalesan|ishlar qalay|как дела|как ты|how are you|how's it going)/u.test(normalized)) return pack.howAreYou;
  if (/(xayr|ko‘rishguncha|до свидания|пока|goodbye|see you)/u.test(normalized)) return pack.bye;
  if (/(qo‘shilaman|qo'shilaman|to‘g‘ri aytding|согласен|согласна|верно|agreed|i agree|that's right)/u.test(normalized)) return pack.agree;
  if (/(qo‘shilmayman|qo'shilmayman|noto‘g‘ri|не согласен|не согласна|неправильно|disagree|i disagree)/u.test(normalized)) return pack.disagree;
  if (/(challenge|челлендж|bahs|bahslashamiz|давай спор|prove it|isbotla)/u.test(normalized)) return pack.challenge;
  if (/(zerik|скучно|надоело|bored|boring)/u.test(normalized)) return pack.bored;
  if (/[?؟]$/.test(text.trim()) || /(nima|qanday|nega|почему|как|что|what|why|how)\b/u.test(normalized)) return pack.question;

  const tone = classifyTone(text);
  if (tone === 'serious') return pack.serious;
  if (tone === 'playful') return pack.playful;

  // Adapt only to aggregate interaction patterns; message text is never retained.
  const total = Number(styleProfile?.messagesCount || 0);
  if (total >= 5) {
    const playful = Number(styleProfile?.playfulCount || 0);
    const questions = Number(styleProfile?.questionCount || 0);
    const emojis = Number(styleProfile?.emojiCount || 0);
    const short = Number(styleProfile?.shortCount || 0);
    if ((playful >= 3 || emojis >= 4) && playful >= questions) return pack.playful;
    if (questions >= 3 && questions > playful) return pack.question;
    if (short / total >= 0.65) return pack.concise;
  }
  return pack.default;
}
