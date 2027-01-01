const JOKES = {
  uz: [
    'Do‘stim: “Reja tuzdingmi?” Men: “Ha, reja tuzish uchun alohida reja tuzdim.”',
    'Telefonim “xotira to‘ldi” dedi. Men ham: “Menda ham, ayniqsa dushanba kuni”, dedim.',
    'Guruh jimib qoldi. Hatto “online” yozuvi ham o‘zini noqulay his qilyapti.',
    '— Ishlar qalay? — Wi-Fi kabi: ba’zan kuchli, ba’zan umuman yo‘q.',
    'Budilnik bilan munosabatimiz murakkab: u har kuni chaqiradi, men har kuni rad etaman.',
  ],
  ru: [
    'Друг: «План составил?» Я: «Да, составил план, как составить план».',
    'Телефон сказал: «Память заполнена». Я ответил: «У меня тоже, особенно по понедельникам».',
    'В группе такая тишина, что даже статус «в сети» чувствует неловкость.',
    '— Как дела? — Как Wi-Fi: то сигнал отличный, то меня вообще нет.',
    'У меня сложные отношения с будильником: он зовёт каждый день, а я каждый день отказываюсь.',
  ],
  en: [
    'Friend: “Got a plan?” Me: “Yes, a plan for making a plan.”',
    'My phone said “storage full.” Same here, especially on Mondays.',
    'The group is so quiet even the “online” status feels awkward.',
    '“How’s life?” “Like Wi-Fi: strong signal sometimes, gone without warning.”',
    'My alarm clock and I have a complicated relationship: it calls daily, I decline daily.',
  ],
};

export function dailyJoke(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = JOKES[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  return items[index];
}
