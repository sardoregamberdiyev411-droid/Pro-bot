export const COMMAND_MENU = {
  uz: [
    ['start', 'Botni ishga tushirish'], ['yordam', 'Yordam va umumiy buyruqlar'],
    ['profil', 'Shaxsiy profilingiz'], ['til', 'Tilni tanlash: uz, ru, en'],
    ['sir', 'Yashirin xabar yuborish'], ['qoidalar', 'Guruh odob qoidalari'],
    ['unreg', 'Ommaviy chaqiruvlardan voz kechish'], ['reg', 'Chaqiruvlarga qayta qo‘shilish'],
  ],
  ru: [
    ['start', 'Запустить бота'], ['pomosh', 'Помощь и общие команды'],
    ['profil', 'Личный профиль'], ['yazyk', 'Выбрать язык: uz, ru, en'],
    ['sekret', 'Отправить скрытое сообщение'], ['pravila', 'Правила общения'],
    ['unreg', 'Отказаться от массовых упоминаний'], ['reg', 'Снова разрешить упоминания'],
  ],
  en: [
    ['start', 'Start the bot'], ['help', 'Help and general commands'],
    ['profile', 'Your personal profile'], ['language', 'Choose language: uz, ru, en'],
    ['secret', 'Send a hidden group message'], ['rules', 'Group guidelines'],
    ['unreg', 'Opt out of group callouts'], ['reg', 'Allow group callouts again'],
  ],
};

export const ADMIN_COMMAND_MENU = {
  uz: [
    ['groupadmin', 'Guruhning shaxsiy admin paneli'], ['all', 'Guruhdagi barcha tanilgan a’zolarni chaqirish'], ['call', 'So‘nggi 24 soatda faol a’zolarni chaqirish'],
    ['guruh_tili', 'Guruh tilini tanlash: uz, ru, en'],
    ['avtooyin', 'Avtomatik o‘yinlarni yoqish yoki o‘chirish'],
    ['ogohlantir', 'A’zoga ogohlantirish berish'],
    ['ogohlantirishlar', 'A’zoning ogohlantirishlarini ko‘rish'],
    ['ogohlantirishni_tozala', 'Ogohlantirishlarni tozalash'],
    ['ochir', 'Javob berilgan xabarni o‘chirish'],
    ['chekla', 'A’zoni vaqtincha cheklash'],
    ['moderatsiyani_yoq', 'Moderatsiyani yoqish'],
    ['moderatsiyani_ochir', 'Moderatsiyani o‘chirish'],
    ['guruh_holati', 'Moderatsiya holati'],
  ],
  ru: [
    ['upravlenie', 'Личная панель управления группой'], ['all', 'Позвать всех известных участников'], ['call', 'Позвать активных за последние 24 часа'],
    ['yazyk_gruppy', 'Язык группы: uz, ru, en'],
    ['avtoigry', 'Включить или выключить автоигры'],
    ['pred', 'Выдать предупреждение участнику'],
    ['predy', 'Посмотреть предупреждения участника'],
    ['sbros_pred', 'Сбросить предупреждения'],
    ['udalit', 'Удалить сообщение'],
    ['mut', 'Временно ограничить участника'],
    ['moder_vkl', 'Включить модерацию'],
    ['moder_vykl', 'Выключить модерацию'],
    ['status_moder', 'Статус модерации'],
  ],
  en: [
    ['groupadmin', 'Open the private group admin panel'], ['all', 'Call all known group members'], ['call', 'Call members active in the last 24 hours'],
    ['grouplanguage', 'Set group language: uz, ru, en'],
    ['autogames', 'Enable or disable automatic games'],
    ['warn', 'Warn a member'],
    ['warnings', 'View a member’s warnings'],
    ['clearwarnings', 'Reset a member’s warnings'],
    ['delete', 'Delete the replied-to message'],
    ['restrict', 'Temporarily restrict a member'],
    ['moderationon', 'Enable moderation'],
    ['moderationoff', 'Disable moderation'],
    ['moderation', 'Moderation status'],
  ],
};

export function commandsForLanguage(language) {
  const entries = COMMAND_MENU[language] || COMMAND_MENU.uz;
  return entries.map(([command, description]) => ({ command, description }));
}

export function adminCommandsForLanguage(language) {
  const entries = ADMIN_COMMAND_MENU[language] || ADMIN_COMMAND_MENU.uz;
  return entries.map(([command, description]) => ({ command, description }));
}

export async function syncChatCommands(api, chatId, language) {
  await api.setMyCommands({
    commands: commandsForLanguage(language),
    scope: { type: 'chat', chat_id: chatId },
  });
  if (Number(chatId) < 0) {
    return api.setMyCommands({
      commands: adminCommandsForLanguage(language),
      scope: { type: 'chat_administrators', chat_id: chatId },
    });
  }
  return true;
}
