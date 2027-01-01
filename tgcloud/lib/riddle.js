const RIDDLES = {
  uz: [
    { question: 'Qanoti yo‘q — uchadi, oyog‘i yo‘q — qochadi. Bu nima?', answers: ['vaqt', 'shamol'], displayAnswer: 'Vaqt' },
    { question: 'O‘zi bitta, ko‘zi mingta. Bu nima?', answers: ['elak'], displayAnswer: 'Elak' },
    { question: 'Qishda ham, yozda ham bir xil rangda. Bu nima?', answers: ['archa', 'qarag‘ay'], displayAnswer: 'Archa yoki qarag‘ay' },
  ],
  ru: [
    { question: 'Без крыльев летит, без ног убегает. Что это?', answers: ['время'], displayAnswer: 'Время' },
    { question: 'Сам один, а глаз тысячи. Что это?', answers: ['сито'], displayAnswer: 'Сито' },
    { question: 'И зимой, и летом одним цветом. Что это?', answers: ['ель', 'сосна'], displayAnswer: 'Ель или сосна' },
  ],
  en: [
    { question: 'It flies without wings and runs without legs. What is it?', answers: ['time'], displayAnswer: 'Time' },
    { question: 'It has one body and thousands of eyes. What is it?', answers: ['sieve'], displayAnswer: 'A sieve' },
    { question: 'It stays the same colour in winter and summer. What is it?', answers: ['evergreen', 'pine', 'fir'], displayAnswer: 'An evergreen tree' },
  ],
};

export function dailyRiddle(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = RIDDLES[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  return { ...items[index], answers: [...items[index].answers] };
}

export function isRiddleAnswer(text, riddle) {
  const normalize = (value) => String(value || '')
    .toLocaleLowerCase()
    .normalize('NFKC')
    .replace(/[‘’`´]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, '');
  const candidate = normalize(text);
  return candidate.length > 0 && riddle.answers.some((answer) => normalize(answer) === candidate);
}
