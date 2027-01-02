const QUESTIONS = {
  uz: [
    { question: 'Quyosh tizimidagi eng katta sayyora qaysi?', options: ['Yer', 'Yupiter', 'Mars', 'Venera'], correct: 1, explanation: 'Yupiter — Quyosh tizimidagi eng katta sayyora.' },
    { question: 'O‘zbekiston poytaxti qaysi shahar?', options: ['Samarqand', 'Buxoro', 'Toshkent', 'Xiva'], correct: 2, explanation: 'O‘zbekiston poytaxti — Toshkent.' },
    { question: 'Bir kilometr necha metr?', options: ['100', '500', '1000', '10 000'], correct: 2, explanation: 'Bir kilometr 1000 metrga teng.' },
    { question: 'Kimyoviy belgisi O bo‘lgan element qaysi?', options: ['Oltin', 'Kislorod', 'Kumush', 'Temir'], correct: 1, explanation: 'O — kislorodning kimyoviy belgisi.' },
    { question: 'Bir soatda necha soniya bor?', options: ['600', '1800', '3600', '6000'], correct: 2, explanation: '60 daqiqa × 60 soniya = 3600 soniya.' },
    { question: 'Uchburchak ichki burchaklari yig‘indisi qancha?', options: ['90°', '180°', '270°', '360°'], correct: 1, explanation: 'Evklid geometriyasida uchburchak burchaklari yig‘indisi 180°.' },
    { question: 'Yer yuzidagi eng katta okean qaysi?', options: ['Atlantika', 'Hind', 'Shimoliy Muz', 'Tinch'], correct: 3, explanation: 'Tinch okeani maydoni bo‘yicha eng kattasi.' },
    { question: '64 sonining kvadrat ildizi nechaga teng?', options: ['6', '7', '8', '9'], correct: 2, explanation: '8 × 8 = 64.' },
    { question: 'Odam yuragida nechta kamera bor?', options: ['2', '3', '4', '5'], correct: 2, explanation: 'Yurak ikki bo‘lmacha va ikki qorinchadan iborat.' },
    { question: 'Kompyuter xotirasida 1 bayt necha bitdan iborat?', options: ['4', '8', '16', '32'], correct: 1, explanation: 'Bir bayt 8 bitdan tashkil topadi.' },
  ],
  ru: [
    { question: 'Какая планета самая большая в Солнечной системе?', options: ['Земля', 'Юпитер', 'Марс', 'Венера'], correct: 1, explanation: 'Юпитер — крупнейшая планета Солнечной системы.' },
    { question: 'Какой город является столицей Узбекистана?', options: ['Самарканд', 'Бухара', 'Ташкент', 'Хива'], correct: 2, explanation: 'Столица Узбекистана — Ташкент.' },
    { question: 'Сколько метров в одном километре?', options: ['100', '500', '1000', '10 000'], correct: 2, explanation: 'Один километр равен 1000 метрам.' },
    { question: 'Какой элемент обозначается символом O?', options: ['Золото', 'Кислород', 'Серебро', 'Железо'], correct: 1, explanation: 'O — химический символ кислорода.' },
    { question: 'Сколько секунд в одном часе?', options: ['600', '1800', '3600', '6000'], correct: 2, explanation: '60 минут × 60 секунд = 3600 секунд.' },
    { question: 'Чему равна сумма внутренних углов треугольника?', options: ['90°', '180°', '270°', '360°'], correct: 1, explanation: 'В евклидовой геометрии сумма углов треугольника равна 180°.' },
    { question: 'Какой океан самый большой на Земле?', options: ['Атлантический', 'Индийский', 'Северный Ледовитый', 'Тихий'], correct: 3, explanation: 'Тихий океан — крупнейший по площади.' },
    { question: 'Чему равен квадратный корень из 64?', options: ['6', '7', '8', '9'], correct: 2, explanation: '8 × 8 = 64.' },
    { question: 'Сколько камер в сердце человека?', options: ['2', '3', '4', '5'], correct: 2, explanation: 'Сердце состоит из двух предсердий и двух желудочков.' },
    { question: 'Сколько бит содержится в одном байте?', options: ['4', '8', '16', '32'], correct: 1, explanation: 'Один байт состоит из 8 бит.' },
  ],
  en: [
    { question: 'Which is the largest planet in the Solar System?', options: ['Earth', 'Jupiter', 'Mars', 'Venus'], correct: 1, explanation: 'Jupiter is the largest planet in the Solar System.' },
    { question: 'What is the capital of Uzbekistan?', options: ['Samarkand', 'Bukhara', 'Tashkent', 'Khiva'], correct: 2, explanation: 'Tashkent is the capital of Uzbekistan.' },
    { question: 'How many metres are in one kilometre?', options: ['100', '500', '1000', '10,000'], correct: 2, explanation: 'One kilometre equals 1000 metres.' },
    { question: 'Which element has the chemical symbol O?', options: ['Gold', 'Oxygen', 'Silver', 'Iron'], correct: 1, explanation: 'O is the chemical symbol for oxygen.' },
    { question: 'How many seconds are there in one hour?', options: ['600', '1800', '3600', '6000'], correct: 2, explanation: '60 minutes × 60 seconds = 3600 seconds.' },
    { question: 'What is the sum of a triangle’s interior angles?', options: ['90°', '180°', '270°', '360°'], correct: 1, explanation: 'In Euclidean geometry, a triangle’s interior angles sum to 180°.' },
    { question: 'Which is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correct: 3, explanation: 'The Pacific is the largest ocean by area.' },
    { question: 'What is the square root of 64?', options: ['6', '7', '8', '9'], correct: 2, explanation: '8 × 8 = 64.' },
    { question: 'How many chambers does the human heart have?', options: ['2', '3', '4', '5'], correct: 2, explanation: 'The heart has two atria and two ventricles.' },
    { question: 'How many bits are in one byte?', options: ['4', '8', '16', '32'], correct: 1, explanation: 'One byte contains 8 bits.' },
  ],
};

export function quizQuestion(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const questions = QUESTIONS[lang];
  const index = Math.abs(Number(seed) || 0) % questions.length;
  const item = questions[index];
  return { ...item, options: [...item.options] };
}
