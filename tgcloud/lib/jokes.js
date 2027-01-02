const JOKES = {
  uz: [
    'Do‘stim: “Reja tuzdingmi?” Men: “Ha, reja tuzish uchun alohida reja tuzdim.”',
    'Telefonim “xotira to‘ldi” dedi. Men ham: “Menda ham, ayniqsa dushanba kuni”, dedim.',
    'Guruh jimib qoldi. Hatto “online” yozuvi ham o‘zini noqulay his qilyapti.',
    '— Ishlar qalay? — Wi-Fi kabi: ba’zan kuchli, ba’zan umuman yo‘q.',
    'Budilnik bilan munosabatimiz murakkab: u har kuni chaqiradi, men har kuni rad etaman.',
    'Men sport zaliga yozildim. Hozircha faqat zal menga yozgan xabarlarni o‘qiyapman.',
    'Kompyuterim juda aqlli: xatolarimni mendan oldin topadi, lekin tuzatishni o‘zimdan kutadi.',
    '— Nega daftarni ochmading? — Ichidagi bilimlar dam olayotgan ekan.',
    'Internet sekinlashsa, men ham falsafiy o‘ylanib qolaman: balki shoshilmaslik kerakdir.',
    'Rejam juda aniq edi. Faqat hayot bilan kelishib olmagandim.',
  ],
  ru: [
    'Друг: «План составил?» Я: «Да, составил план, как составить план».',
    'Телефон сказал: «Память заполнена». Я ответил: «У меня тоже, особенно по понедельникам».',
    'В группе такая тишина, что даже статус «в сети» чувствует неловкость.',
    '— Как дела? — Как Wi-Fi: то сигнал отличный, то меня вообще нет.',
    'У меня сложные отношения с будильником: он зовёт каждый день, а я каждый день отказываюсь.',
    'Я записался в спортзал. Пока только читаю сообщения, которые зал мне присылает.',
    'Мой компьютер умный: находит мои ошибки раньше меня, но исправлять предлагает самому.',
    '— Почему не открыл тетрадь? — Знания внутри отдыхали.',
    'Когда интернет тормозит, я тоже начинаю философствовать: может, не стоит спешить?',
    'План был идеальным. Я просто не согласовал его с жизнью.',
  ],
  en: [
    'Friend: “Got a plan?” Me: “Yes, a plan for making a plan.”',
    'My phone said “storage full.” Same here, especially on Mondays.',
    'The group is so quiet even the “online” status feels awkward.',
    '“How’s life?” “Like Wi-Fi: strong signal sometimes, gone without warning.”',
    'My alarm clock and I have a complicated relationship: it calls daily, I decline daily.',
    'I joined a gym. So far, I only read the messages the gym sends me.',
    'My computer is clever: it finds my mistakes before I do, then asks me to fix them.',
    '“Why did you not open your notebook?” “The knowledge inside was resting.”',
    'When the internet slows down, I become philosophical: perhaps rushing is overrated.',
    'My plan was perfect. I just forgot to coordinate it with real life.',
  ],
};

export function dailyJoke(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = JOKES[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  return items[index];
}
