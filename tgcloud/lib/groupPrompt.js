const PROMPTS = {
  uz: [
    { question: 'Dam olish kuni qaysi biri?', options: ['Tabiat qo‘ynida sayr', 'Uyda film ko‘rish'] },
    { question: 'Guruhda qaysi o‘yin qiziqroq?', options: ['Topishmoq', 'Tezkor viktorina'] },
    { question: 'Bir kunlik superqobiliyat tanlang:', options: ['Ko‘rinmas bo‘lish', 'Teleportatsiya'] },
    { question: 'Sayohat uchun qaysi biri?', options: ['Tog‘lar', 'Dengiz'] },
    { question: 'Guruh loyihasida eng muhim narsa nima?', options: ['Aniq reja', 'Vazifalarni teng taqsimlash'] },
    { question: 'Bir hafta bo‘sh vaqtingiz bo‘lsa, nimani tanlaysiz?', options: ['Yangi ko‘nikma o‘rganish', 'Yangi joylarni ko‘rish'] },
    { question: 'Qiyin masalani qanday hal qilgan ma’qul?', options: ['Avval dalillarni yig‘ish', 'Bir nechta yechimni sinash'] },
    { question: 'Qaysi formatdagi suhbat sizga qiziq?', options: ['Bahs va dalillar', 'Erkin ijodiy fikrlar'] },
  ],
  ru: [
    { question: 'Как провести выходной?', options: ['Прогулка на природе', 'Фильм дома'] },
    { question: 'Какая игра интереснее для группы?', options: ['Загадки', 'Быстрая викторина'] },
    { question: 'Выберите суперспособность на один день:', options: ['Невидимость', 'Телепортация'] },
    { question: 'Куда отправиться в путешествие?', options: ['В горы', 'К морю'] },
    { question: 'Что важнее всего в групповом проекте?', options: ['Чёткий план', 'Равное распределение задач'] },
    { question: 'Если есть свободная неделя, что выберете?', options: ['Освоить новый навык', 'Посетить новое место'] },
    { question: 'Как лучше решать сложную задачу?', options: ['Сначала собрать факты', 'Проверить несколько решений'] },
    { question: 'Какой формат обсуждения интереснее?', options: ['Дискуссия с аргументами', 'Свободный обмен идеями'] },
  ],
  en: [
    { question: 'How would you spend a day off?', options: ['A walk outdoors', 'A movie at home'] },
    { question: 'Which group game sounds more fun?', options: ['Riddles', 'Quick quiz'] },
    { question: 'Choose a superpower for one day:', options: ['Invisibility', 'Teleportation'] },
    { question: 'Where would you travel?', options: ['Mountains', 'The seaside'] },
    { question: 'What matters most in a group project?', options: ['A clear plan', 'An even task split'] },
    { question: 'If you had a free week, what would you choose?', options: ['Learn a new skill', 'Visit somewhere new'] },
    { question: 'What is the best way to solve a difficult problem?', options: ['Gather evidence first', 'Test several solutions'] },
    { question: 'Which discussion format sounds more interesting?', options: ['Debate with evidence', 'Open creative exchange'] },
  ],
};

export function dailyGroupPrompt(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = PROMPTS[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  return { ...items[index], options: [...items[index].options] };
}
