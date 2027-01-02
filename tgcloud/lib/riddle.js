const RIDDLES = {
  uz: [
    { question: 'Qanoti yo‘q — uchadi, oyog‘i yo‘q — qochadi. Bu nima?', answers: ['vaqt', 'shamol'], displayAnswer: 'Vaqt' },
    { question: 'O‘zi bitta, ko‘zi mingta. Bu nima?', answers: ['elak'], displayAnswer: 'Elak' },
    { question: 'Qishda ham, yozda ham bir xil rangda. Bu nima?', answers: ['archa', 'qarag‘ay'], displayAnswer: 'Archa yoki qarag‘ay' },
    { question: 'Tili yo‘q, lekin gapiradi; qulog‘i yo‘q, lekin javob qaytaradi. Bu nima?', answers: ['aks sado', 'sado'], displayAnswer: 'Aks sado' },
    { question: 'Qancha ko‘p olsang, shuncha kattalashadi. Bu nima?', answers: ['chuqur', 'kovak'], displayAnswer: 'Chuqur' },
    { question: 'Oq qobiq ichida sariq xazina yashiringan. Bu nima?', answers: ['tuxum'], displayAnswer: 'Tuxum' },
    { question: 'Kechasi ko‘rinadi, tong otganda ko‘zdan yo‘qoladi. Bular nima?', answers: ['yulduz', 'yulduzlar'], displayAnswer: 'Yulduzlar' },
    { question: 'Yomg‘irdan keyin soyasiz o‘sadi, ammo daraxt emas. Bu nima?', answers: ['qoziqorin', 'qo‘ziqorin'], displayAnswer: 'Qo‘ziqorin' },
    { question: 'O‘zi yonib, atrofga yorug‘lik beradi. Bu nima?', answers: ['sham'], displayAnswer: 'Sham' },
    { question: 'Osmonda suzadi, yomg‘irni olib yuradi. Bu nima?', answers: ['bulut'], displayAnswer: 'Bulut' },
  ],
  ru: [
    { question: 'Без крыльев летит, без ног убегает. Что это?', answers: ['время'], displayAnswer: 'Время' },
    { question: 'Сам один, а глаз тысячи. Что это?', answers: ['сито'], displayAnswer: 'Сито' },
    { question: 'И зимой, и летом одним цветом. Что это?', answers: ['ель', 'сосна'], displayAnswer: 'Ель или сосна' },
    { question: 'Без языка говорит, без ушей отвечает. Что это?', answers: ['эхо'], displayAnswer: 'Эхо' },
    { question: 'Чем больше из него берёшь, тем больше оно становится. Что это?', answers: ['яма'], displayAnswer: 'Яма' },
    { question: 'В белой скорлупе спрятано жёлтое сокровище. Что это?', answers: ['яйцо'], displayAnswer: 'Яйцо' },
    { question: 'Ночью видны, а на рассвете исчезают. Что это?', answers: ['звёзды', 'звезды'], displayAnswer: 'Звёзды' },
    { question: 'После дождя растёт без тени, но это не дерево. Что это?', answers: ['гриб'], displayAnswer: 'Гриб' },
    { question: 'Сам горит, а вокруг становится светлее. Что это?', answers: ['свеча'], displayAnswer: 'Свеча' },
    { question: 'Плывёт по небу и приносит дождь. Что это?', answers: ['облако'], displayAnswer: 'Облако' },
  ],
  en: [
    { question: 'It flies without wings and runs without legs. What is it?', answers: ['time'], displayAnswer: 'Time' },
    { question: 'It has one body and thousands of eyes. What is it?', answers: ['sieve'], displayAnswer: 'A sieve' },
    { question: 'It stays the same colour in winter and summer. What is it?', answers: ['evergreen', 'pine', 'fir'], displayAnswer: 'An evergreen tree' },
    { question: 'It speaks without a tongue and answers without ears. What is it?', answers: ['echo'], displayAnswer: 'An echo' },
    { question: 'The more you take away, the bigger it becomes. What is it?', answers: ['a hole', 'hole'], displayAnswer: 'A hole' },
    { question: 'A white shell holds a yellow treasure. What is it?', answers: ['egg', 'an egg'], displayAnswer: 'An egg' },
    { question: 'They appear at night and fade at sunrise. What are they?', answers: ['stars', 'star'], displayAnswer: 'Stars' },
    { question: 'It grows after rain but is not a tree. What is it?', answers: ['mushroom', 'a mushroom'], displayAnswer: 'A mushroom' },
    { question: 'It burns itself to make the room brighter. What is it?', answers: ['candle', 'a candle'], displayAnswer: 'A candle' },
    { question: 'It floats across the sky and carries rain. What is it?', answers: ['cloud', 'a cloud'], displayAnswer: 'A cloud' },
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
