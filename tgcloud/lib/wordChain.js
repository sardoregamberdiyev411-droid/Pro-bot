const START_WORDS = {
  uz: ['kitob', 'daraxt', 'shamol', 'bahor', 'telefon'],
  ru: ['арбуз', 'город', 'река', 'машина', 'солнце'],
  en: ['planet', 'river', 'garden', 'window', 'music'],
};

export function normalizeWord(value = '') {
  const raw = String(value).trim().toLocaleLowerCase();
  // Accept common Uzbek apostrophe variants and normalize them consistently.
  const word = raw.replace(/[’‘ʻʼ＇`]/gu, "'");
  return /^[\p{L}]+(?:'[\p{L}]+)*$/u.test(word) ? word : null;
}

export function requiredFirstLetter(word = '') {
  const normalized = normalizeWord(word);
  if (!normalized) return null;
  const letters = Array.from(normalized.replace(/'/gu, ''));
  if (!letters.length) return null;
  const last = letters[letters.length - 1];
  if ((last === 'ь' || last === 'ъ') && letters.length > 1) return letters[letters.length - 2];
  return last;
}

export function validateNextWord(previousWord, candidate) {
  const word = normalizeWord(candidate);
  const required = requiredFirstLetter(previousWord);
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
  return history.includes(String(word).toLocaleLowerCase());
}

export function addWordToHistory(history, word) {
  const safeHistory = Array.isArray(history) ? history : [];
  const normalized = String(word).toLocaleLowerCase();
  return [...safeHistory, normalized].slice(-100);
}
