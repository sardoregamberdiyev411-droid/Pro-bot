const PROMPTS = {
  uz: [
    { question: 'Dam olish kuni qaysi biri?', options: ['Tabiat qo‘ynida sayr', 'Uyda film ko‘rish'] },
    { question: 'Guruhda qaysi o‘yin qiziqroq?', options: ['Topishmoq', 'Tezkor viktorina'] },
    { question: 'Bir kunlik superqobiliyat tanlang:', options: ['Ko‘rinmas bo‘lish', 'Teleportatsiya'] },
    { question: 'Sayohat uchun qaysi biri?', options: ['Tog‘lar', 'Dengiz'] },
  ],
  ru: [
    { question: 'Как провести выходной?', options: ['Прогулка на природе', 'Фильм дома'] },
    { question: 'Какая игра интереснее для группы?', options: ['Загадки', 'Быстрая викторина'] },
    { question: 'Выберите суперспособность на один день:', options: ['Невидимость', 'Телепортация'] },
    { question: 'Куда отправиться в путешествие?', options: ['В горы', 'К морю'] },
  ],
  en: [
    { question: 'How would you spend a day off?', options: ['A walk outdoors', 'A movie at home'] },
    { question: 'Which group game sounds more fun?', options: ['Riddles', 'Quick quiz'] },
    { question: 'Choose a superpower for one day:', options: ['Invisibility', 'Teleportation'] },
    { question: 'Where would you travel?', options: ['Mountains', 'The seaside'] },
  ],
};

export function dailyGroupPrompt(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = PROMPTS[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  return { ...items[index], options: [...items[index].options] };
}
