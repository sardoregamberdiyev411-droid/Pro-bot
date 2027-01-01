const replies = {
  uz: {
    greeting: (name) => 'Ha, ' + name + ', eshitaman. Nima gap?',
    thanks: 'Arzimaydi. Yana xizmatdaman.',
    bored: 'Unda guruhdagilar jimlik rekordini yangilamasin — kimda qiziq mavzu bor?',
    question: 'Savolni tashlang, birga aniqlashtiramiz.',
    playful: 'Hazilni tushundim. Davomini ham eshitamizmi yoki shu joyida afsona bo‘lib qolsinmi? 😄',
    serious: 'Tushundim. Bu masalaga hazilsiz yondashaman — aniqroq tafsilot bera olasizmi?',
    default: 'Menga murojaat qildingizmi? Gapni davom ettiring, tinglayapman.'
  },
  ru: {
    greeting: (name) => 'Да, ' + name + ', слушаю. Что случилось?',
    thanks: 'Не за что. Обращайтесь.',
    bored: 'Тогда пусть группа прервёт режим тишины — у кого есть интересная тема?',
    question: 'Задавайте вопрос, попробуем разобраться.',
    playful: 'Шутку понял. Продолжение будет или оставим это легендой? 😄',
    serious: 'Понял. Без шуток: расскажите немного подробнее, чтобы ответить точнее.',
    default: 'Вы ко мне обращаетесь? Продолжайте, я слушаю.'
  },
  en: {
    greeting: (name) => 'Yes, ' + name + ", I'm listening. What's up?",
    thanks: 'You’re welcome. Happy to help.',
    bored: 'Someone break the silence — who has an interesting topic?',
    question: 'Send the question and we can work through it.',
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

  const tone = classifyTone(text);
  if (tone === 'serious') return pack.serious;
  if (tone === 'playful') return pack.playful;
  return pack.default;
}
