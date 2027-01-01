const lines = {
  uz: [
    "Bugungi faollik hozircha past. Suhbatni kim boshlab beradi?",
    "Bugun guruhda suhbat jonli ketyapti.",
    "Bugun xabarlar ancha ko‘paydi. Hazil yaxshi, spam shart emas."
  ],
  ru: [
    "Сегодня активность пока невысокая. Кто начнёт разговор?",
    "Сегодня в группе идёт оживлённое общение.",
    "Сегодня сообщений уже много. Шутки — да, спам — нет."
  ],
  en: [
    "Activity is still quiet today. Who will start the conversation?",
    "The group is having a lively day.",
    "There have been many messages today. Jokes are fine; spam is not."
  ]
};

export function groupPulse(language, dailyMessageCount) {
  const lang = ["uz", "ru", "en"].includes(language) ? language : "uz";
  const bucket = dailyMessageCount < 5 ? 0 : dailyMessageCount < 25 ? 1 : 2;
  return lines[lang][bucket];
}
