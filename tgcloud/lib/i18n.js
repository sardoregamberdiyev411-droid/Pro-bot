import { SUPPORTED_LANGUAGES } from './config.js';

const MESSAGES = {
  uz: {
    start: 'Salom! Men guruhdagi faollikni kuzataman, tartibni saqlashga yordam beraman va suhbatga mos imkoniyatlarni bosqichma-bosqich o‘rganaman.',
    help: 'Buyruqlar:\n/profile — shaxsiy profilingiz\n/lang uz|ru|en — tilni tanlash\n/hazil — kunlik guruh hazili\n/topishmoq — kunlik topishmoq o‘yini\n/reyting — guruh topishmoq reytingi\n/savol — kunlik guruh muhokama so‘rovi\n/quiz — kunlik guruh viktorinasi\n/pulse — guruh bugungi faolligi\n/rules — guruh odob qoidalari\n/admin — bot egasi statistikasi\n/modstatus — moderatsiya holati\n/modon — ogohlantirishlarni yoqish\n/modoff — ogohlantirishlarni o‘chirish',
    privateOnly: 'Bu bo‘lim faqat shaxsiy chatda ochiladi. Botga alohida yozing.',
    profile: (u) => `Shaxsiy profilingiz\nIsm: ${u.firstName || '—'}\nTil: ${u.language}\nXabarlar soni: ${u.messagesCount || 0}`,
    langSet: 'Til saqlandi: ',
    badLang: 'Til kodi uz, ru yoki en bo‘lishi kerak.',
    adminOnly: 'Bu buyruq faqat bot egasi uchun.',
    rules: 'Guruh qoidalari:\n• Bir-biringizga hurmat bilan munosabatda bo‘ling.\n• Spam va takroriy reklama yubormang.\n• Shaxsiy ma’lumotlarni ruxsatsiz tarqatmang.\n• Hazil kamsitish yoki ta’qibga aylanmasin.',
    riddleCorrect: (answer) => `To‘g‘ri! Javob: ${answer}. 🎉`,
    riddleTryAgain: 'Bu javob emas. Topishmoqqa javob berish uchun bot yuborgan savolga javob yozing.',
    riddleAlreadyScored: 'Bugungi topishmoq uchun ballingiz avval hisoblangan. Ertaga yana urinib ko‘ring.',
    riddleNoScores: 'Hali reyting yo‘q. /topishmoq bilan boshlang!',
    riddleLeaderboard: (lines) => `🏆 Guruh topishmoq reytingi:\n${lines}`,
    modAdminOnly: 'Bu sozlamani faqat guruh administratori o‘zgartira oladi.',
    modEnabled: 'Moderatsiya ogohlantirishlari yoqilgan.',
    modDisabled: 'Moderatsiya ogohlantirishlari o‘chirilgan.',
    modTurnedOn: 'Moderatsiya ogohlantirishlari yoqildi.',
    modTurnedOff: 'Moderatsiya ogohlantirishlari o‘chirildi.',
    rateWarning: 'Qisqa vaqt ichida juda ko‘p xabar yuborildi. Biroz tanaffus qiling.',
    spamWarning: 'Xabar spamga o‘xshash belgilarni o‘z ichiga oladi. Iltimos, takroriy yuborish va haddan tashqari havola yoki belgilashlardan saqlaning.',
    welcome: (names) => `Xush kelibsiz, ${names}! Guruhga qo‘shilganingiz yaxshi bo‘ldi. 👋`,
    stats: (s) => `Bot statistikasi\nFoydalanuvchilar: ${s.users}\nGuruhlar: ${s.groups}\nGuruh xabarlari: ${s.messages}\nOxirgi 7 kunda faol: ${s.active7d}\n30 kundan ortiq nofaol: ${s.inactive30d}\nTillar — O‘zbek: ${s.uz}, Русский: ${s.ru}, English: ${s.en}`, 
  },
  ru: {
    start: 'Привет! Я отслеживаю активность группы, помогаю поддерживать порядок и постепенно учусь учитывать контекст общения.',
    help: 'Команды:\n/profile — ваш личный профиль\n/lang uz|ru|en — выбрать язык\n/hazil — ежедневная шутка\n/topishmoq — ежедневная загадка\n/reyting — рейтинг группы\n/savol — ежедневный опрос для группы\n/quiz — ежедневная викторина группы\n/pulse — активность группы сегодня\n/rules — правила общения\n/admin — статистика владельца бота\n/modstatus — статус модерации\n/modon — включить предупреждения\n/modoff — выключить предупреждения',
    privateOnly: 'Этот раздел доступен только в личном чате. Напишите боту отдельно.',
    profile: (u) => `Ваш профиль\nИмя: ${u.firstName || '—'}\nЯзык: ${u.language}\nСообщений: ${u.messagesCount || 0}`,
    langSet: 'Язык сохранён: ',
    badLang: 'Код языка должен быть uz, ru или en.',
    adminOnly: 'Эта команда доступна только владельцу бота.',
    rules: 'Правила группы:\n• Уважайте друг друга.\n• Не отправляйте спам и повторную рекламу.\n• Не распространяйте личные данные без разрешения.\n• Шутки не должны превращаться в травлю.',
    riddleCorrect: (answer) => `Верно! Ответ: ${answer}. 🎉`,
    riddleTryAgain: 'Не угадали. Ответьте именно на сообщение бота с загадкой.',
    riddleAlreadyScored: 'За сегодняшнюю загадку балл уже начислен. Попробуйте завтра.',
    riddleNoScores: 'Пока рейтинга нет. Начните с /topishmoq!',
    riddleLeaderboard: (lines) => `🏆 Рейтинг группы по загадкам:\n${lines}`,
    modAdminOnly: 'Изменять эти настройки могут только администраторы группы.',
    modEnabled: 'Предупреждения модерации включены.',
    modDisabled: 'Предупреждения модерации выключены.',
    modTurnedOn: 'Предупреждения модерации включены.',
    modTurnedOff: 'Предупреждения модерации выключены.',
    rateWarning: 'Вы отправляете слишком много сообщений за короткое время. Сделайте небольшую паузу.',
    spamWarning: 'Сообщение похоже на спам. Не отправляйте повторы и слишком много ссылок или упоминаний.',
    welcome: (names) => `Добро пожаловать, ${names}! Рады видеть вас в группе. 👋`,
    stats: (s) => `Статистика бота\nПользователи: ${s.users}\nГруппы: ${s.groups}\nСообщения в группах: ${s.messages}\nАктивны за 7 дней: ${s.active7d}\nНеактивны более 30 дней: ${s.inactive30d}\nЯзыки — узбекский: ${s.uz}, русский: ${s.ru}, английский: ${s.en}`, 
  },
  en: {
    start: 'Hello! I track group activity, help with moderation, and gradually learn the context of conversations.',
    help: 'Commands:\n/profile — your private profile\n/lang uz|ru|en — choose language\n/hazil — daily group joke\n/topishmoq — daily riddle game\n/reyting — group riddle leaderboard\n/savol — daily group poll\n/quiz — daily group quiz\n/pulse — group activity today\n/rules — group guidelines\n/admin — bot owner statistics\n/modstatus — moderation status\n/modon — enable warnings\n/modoff — disable warnings',
    privateOnly: 'This section is available only in a private chat. Message the bot directly.',
    profile: (u) => `Your profile\nName: ${u.firstName || '—'}\nLanguage: ${u.language}\nMessages: ${u.messagesCount || 0}`,
    langSet: 'Language saved: ',
    badLang: 'Language code must be uz, ru, or en.',
    adminOnly: 'This command is available only to the bot owner.',
    rules: 'Group guidelines:\n• Treat each other with respect.\n• Do not spam or repeat advertisements.\n• Do not share personal information without permission.\n• Keep jokes friendly; do not turn them into harassment.',
    riddleCorrect: (answer) => `Correct! Answer: ${answer}. 🎉`,
    riddleTryAgain: 'Not quite. Reply directly to the bot’s riddle message with your answer.',
    riddleAlreadyScored: 'You have already earned today’s riddle point. Try again tomorrow.',
    riddleNoScores: 'No scores yet. Start with /topishmoq!',
    riddleLeaderboard: (lines) => `🏆 Group riddle leaderboard:\n${lines}`,
    modAdminOnly: 'Only group administrators can change these settings.',
    modEnabled: 'Moderation warnings are enabled.',
    modDisabled: 'Moderation warnings are disabled.',
    modTurnedOn: 'Moderation warnings enabled.',
    modTurnedOff: 'Moderation warnings disabled.',
    rateWarning: 'You are sending too many messages in a short time. Please pause briefly.',
    spamWarning: 'This message looks like spam. Avoid repeated text and excessive links or mentions.',
    welcome: (names) => `Welcome, ${names}! Glad to have you in the group. 👋`,
    stats: (s) => `Bot statistics\nUsers: ${s.users}\nGroups: ${s.groups}\nGroup messages: ${s.messages}\nActive in last 7 days: ${s.active7d}\nInactive for over 30 days: ${s.inactive30d}\nLanguages — Uzbek: ${s.uz}, Russian: ${s.ru}, English: ${s.en}`, 
  },
};

export function languageOf(value) {
  return SUPPORTED_LANGUAGES.includes(value) ? value : 'uz';
}

export function t(language, key, ...args) {
  const pack = MESSAGES[languageOf(language)] || MESSAGES.uz;
  const value = pack[key];
  return typeof value === 'function' ? value(...args) : value;
}
