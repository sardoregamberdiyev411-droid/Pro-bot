const replies = {
  uz: {
    greeting: (name) => 'Ha, ' + name + ', eshitaman. Nima gap?',
    thanks: 'Arzimaydi. Yana xizmatdaman.',
    bored: 'Unda guruhdagilar jimlik rekordini yangilamasin — kimda qiziq mavzu bor?',
    question: 'Savolni tashlang, birga aniqlashtiramiz.',
    default: 'Menga murojaat qildingizmi? Gapni davom ettiring, tinglayapman.'
  },
  ru: {
    greeting: (name) => 'Да, ' + name + ', слушаю. Что случилось?',
    thanks: 'Не за что. Обращайтесь.',
    bored: 'Тогда пусть группа прервёт режим тишины — у кого есть интересная тема?',
    question: 'Задавайте вопрос, попробуем разобраться.',
    default: 'Вы ко мне обращаетесь? Продолжайте, я слушаю.'
  },
  en: {
    greeting: (name) => 'Yes, ' + name + ", I'm listening. What's up?",
    thanks: 'You’re welcome. Happy to help.',
    bored: 'Someone break the silence — who has an interesting topic?',
    question: 'Send the question and we can work through it.',
    default: 'Are you talking to me? Go on, I’m listening.'
  }
};

function hasBotMention(entities, text, username) {
  const target = '@' + username.toLowerCase();
  const fromEntity = entities.some((entity) => {
    if (entity.type !== 'mention') return false;
    return text.slice(entity.offset, entity.offset + entity.length).toLowerCase() === target;
  });
  if (fromEntity) return true;

  const lower = text.toLowerCase();
  const index = lower.indexOf(target);
  if (index < 0) return false;
  const before = index === 0 ? '' : lower[index - 1];
  const after = lower[index + target.length] || '';
  return (!before || /\s/.test(before)) && (!after || /[\s.,!?;:]/.test(after));
}

export function addressedReply({ text, language = 'uz', botUsername, replyToBot = false, mentionEntities = [], firstName = 'do‘st' }) {
  if (!text || !botUsername) return null;
  if (!replyToBot && !hasBotMention(mentionEntities, text, botUsername)) return null;

  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const pack = replies[lang];
  const normalized = text.toLowerCase();

  if (/(salom|assalom|привет|здравствуй|hello|hi)\b/u.test(normalized)) return pack.greeting(firstName);
  if (/(rahmat|tashakkur|спасибо|благодарю|thanks|thank you)\b/u.test(normalized)) return pack.thanks;
  if (/(zerik|скучно|надоело|bored|boring)/u.test(normalized)) return pack.bored;
  if (/[?؟]$/.test(text.trim()) || /(nima|qanday|nega|почему|как|что|what|why|how)\b/u.test(normalized)) return pack.question;
  return pack.default;
}
