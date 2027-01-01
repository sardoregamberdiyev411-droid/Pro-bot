const lines = {
  uz: [
    "Bu guruh hozir jim rejimda. Kim birinchi bo‘lib suhbatni boshlaydi?",
    "Guruh uyg‘oq: xabarlar ketma-ketligi to‘xtamayapti.",
    "Bugun guruhda faollik bor. Suhbatni davom ettiring, lekin spamga aylantirmang."
  ],
  ru: [
    "В группе сейчас тихо. Кто первым начнёт разговор?",
    "Группа проснулась: сообщения идут одно за другим.",
    "Сегодня активность есть. Продолжайте общение, но без спама."
  ],
  en: [
    "The group is quiet right now. Who will start the conversation?",
    "The group is awake: messages are coming in steadily.",
    "There is activity today. Keep the conversation going without spamming."
  ]
};

export function groupPulse(language, messageCount) {
  const lang = ["uz", "ru", "en"].includes(language) ? language : "uz";
  const bucket = messageCount < 5 ? 0 : messageCount < 25 ? 1 : 2;
  return lines[lang][bucket];
}
