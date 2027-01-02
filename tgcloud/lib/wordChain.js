const START_WORDS = {
  uz: ['kitob', 'daraxt', 'shamol', 'bahor', 'telefon', 'oyna', 'daryo', 'bulut', 'qalam', 'meva'],
  ru: ['арбуз', 'город', 'река', 'машина', 'солнце', 'облако', 'книга', 'дорога', 'море', 'музыка'],
  en: ['planet', 'river', 'garden', 'window', 'music', 'forest', 'bridge', 'camera', 'pencil', 'island'],
};

export function normalizeWord(value = '') {
  const raw = String(value).trim().toLocaleLowerCase();
  // Accept common Uzbek apostrophe variants and normalize them consistently.
  const word = raw.replace(/[’‘ʻʼ＇`]/gu, "'");
  return (/^[\p{L}]+(?:'[\p{L}]+)*$/u.test(word) || /^[\p{L}]+[og]'$/u.test(word)) ? word : null;
}

export function requiredFirstLetter(word = '', language = 'uz') {
  const normalized = normalizeWord(word);
  if (!normalized) return null;
  if (language === 'uz' && (normalized.endsWith("g'") || normalized.endsWith("o'"))) return normalized.slice(-2);
  const letters = Array.from(normalized.replace(/'/gu, ''));
  if (!letters.length) return null;
  const last = letters[letters.length - 1];
  if (language === 'ru' && (last === 'ь' || last === 'ъ') && letters.length > 1) return letters[letters.length - 2];
  if (language === 'uz' && letters.length > 1) {
    const pair = letters.slice(-2).join('');
    if (['sh', 'ch', 'ng'].includes(pair)) return pair;
  }
  return last;
}

export function validateNextWord(previousWord, candidate, language = 'uz') {
  const word = normalizeWord(candidate);
  const required = requiredFirstLetter(previousWord, language);
  if (!word || !required) return { valid: false, word: null, required };
  return { valid: word.startsWith(required), word, required };
}

export function dailyStartWord(language = 'uz', seed = 0) {
  const list = START_WORDS[language] || START_WORDS.uz;
  const index = Math.abs(Number(seed) || 0) % list.length;
  return list[index];
}

export function hasWordBeenUsed(history, word) {
  if (!Array.isArray(history)) return false;
  const normalized = normalizeWord(word);
  if (!normalized) return false;
  return history.some((entry) => normalizeWord(entry) === normalized);
}

export function addWordToHistory(history, word) {
  const safeHistory = Array.isArray(history) ? history : [];
  const normalized = normalizeWord(word);
  if (!normalized) return Array.isArray(safeHistory) ? safeHistory.slice(-100) : [];
  return [...safeHistory, normalized].slice(-100);
}

export function isExpectedWordChainReply(game, replyToMessageId) {
  const expectedId = Number(game?.promptMessageId || 0);
  return expectedId > 0 && Number(replyToMessageId || 0) === expectedId;
}
