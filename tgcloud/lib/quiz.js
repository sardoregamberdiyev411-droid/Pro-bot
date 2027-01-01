const QUESTIONS = {
  uz: [
    { question: 'Quyosh tizimidagi eng katta sayyora qaysi?', options: ['Yer', 'Yupiter', 'Mars', 'Venera'], correct: 1, explanation: 'Yupiter — Quyosh tizimidagi eng katta sayyora.' },
    { question: 'O‘zbekiston poytaxti qaysi shahar?', options: ['Samarqand', 'Buxoro', 'Toshkent', 'Xiva'], correct: 2, explanation: 'O‘zbekiston poytaxti — Toshkent.' },
    { question: 'Bir kilometr necha metr?', options: ['100', '500', '1000', '10 000'], correct: 2, explanation: 'Bir kilometr 1000 metrga teng.' },
  ],
  ru: [
    { question: 'Какая планета самая большая в Солнечной системе?', options: ['Земля', 'Юпитер', 'Марс', 'Венера'], correct: 1, explanation: 'Юпитер — крупнейшая планета Солнечной системы.' },
    { question: 'Какой город является столицей Узбекистана?', options: ['Самарканд', 'Бухара', 'Ташкент', 'Хива'], correct: 2, explanation: 'Столица Узбекистана — Ташкент.' },
    { question: 'Сколько метров в одном километре?', options: ['100', '500', '1000', '10 000'], correct: 2, explanation: 'Один километр равен 1000 метрам.' },
  ],
  en: [
    { question: 'Which is the largest planet in the Solar System?', options: ['Earth', 'Jupiter', 'Mars', 'Venus'], correct: 1, explanation: 'Jupiter is the largest planet in the Solar System.' },
    { question: 'What is the capital of Uzbekistan?', options: ['Samarkand', 'Bukhara', 'Tashkent', 'Khiva'], correct: 2, explanation: 'Tashkent is the capital of Uzbekistan.' },
    { question: 'How many metres are in one kilometre?', options: ['100', '500', '1000', '10,000'], correct: 2, explanation: 'One kilometre equals 1000 metres.' },
  ],
};

export function quizQuestion(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const questions = QUESTIONS[lang];
  const index = Math.abs(Number(seed) || 0) % questions.length;
  const item = questions[index];
  return { ...item, options: [...item.options] };
}
