const lines = {
  uz: [
    "Guruhning umumiy faollik hisoblagichi hali past. Kim suhbatni boshlab beradi?",
    "Guruhda faollik sezilarli. Suhbat yaxshi ketmoqda.",
    "Guruhda xabarlar ko‘p. Hazil yaxshi, spam esa shart emas."
  ],
  ru: [
    "Общий счётчик активности группы пока невысокий. Кто начнёт разговор?",
    "В группе заметная активность. Разговор идёт хорошо.",
    "В группе много сообщений. Шутки — да, спам — нет."
  ],
  en: [
    "The group's overall activity count is still low. Who will start the conversation?",
    "The group has noticeable activity. The conversation is moving.",
    "There are lots of messages in the group. Jokes are fine; spam is not."
  ]
};

export function groupPulse(language, messageCount) {
  const lang = ["uz", "ru", "en"].includes(language) ? language : "uz";
  const bucket = messageCount < 5 ? 0 : messageCount < 25 ? 1 : 2;
  return lines[lang][bucket];
}
