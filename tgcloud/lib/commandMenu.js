export const COMMAND_MENU = {
  uz: [
    ['profil', 'Shaxsiy profilingiz'], ['til', 'Tilni tanlash: uz, ru, en'],
    ['hazil', 'Kunlik guruh hazili'], ['faollar', 'Guruhdagi faol a’zolar'],
    ['topishmoq', 'Kunlik topishmoq'], ['reyting', 'Topishmoq reytingi'],
    ['bahs', 'Kunlik do‘stona bahs'], ['jamoa', 'Jamoaviy mini-o‘yin'],
    ['zanjir', 'So‘z zanjiri'], ['zanjirstop', 'So‘z zanjirini to‘xtatish'],
    ['savol', 'Guruh muhokamasi'], ['quiz', 'Guruh viktorinasi'],
    ['pulse', 'Guruh faolligi'], ['qoidalar', 'Guruh odob qoidalari'],
    ['guruh', 'Guruh boshqaruvi'], ['guruhadmin', 'Admin boshqaruv paneli'],
    ['guruh_tili', 'Guruh tilini tanlash'], ['avtooyin', 'Avtomatik o‘yinlar: on yoki off'],
    ['moderatsiya', 'Moderatsiya holati'], ['moderatsiyani_yoq', 'Moderatsiyani yoqish'],
    ['moderatsiyani_ochir', 'Moderatsiyani o‘chirish'], ['ogohlantir', 'A’zoni ogohlantirish'],
    ['ogohlantirishlar', 'Ogohlantirishlar soni'], ['ogohlantirishni_tozala', 'Ogohlantirishlarni tozalash'],
    ['ochir', 'Xabarni o‘chirish'], ['chekla', 'A’zoni vaqtincha cheklash'],
    ['yordam', 'Buyruqlar va yordam'],
  ],
  ru: [
    ['profil', 'Личный профиль'], ['yazyk', 'Выбрать язык: uz, ru, en'],
    ['shutka', 'Шутка дня'], ['aktivnye', 'Активные участники'],
    ['zagadka', 'Загадка дня'], ['reiting', 'Рейтинг загадок'],
    ['diskussiya', 'Дружеская дискуссия'], ['komanda', 'Командная мини-игра'],
    ['cepochka', 'Цепочка слов'], ['stopcepochki', 'Остановить цепочку'],
    ['opros', 'Обсуждение группы'], ['quiz', 'Викторина группы'],
    ['pulse', 'Активность группы'], ['pravila', 'Правила общения'],
    ['gruppa', 'Управление группой'], ['upravlenie', 'Панель администратора'],
    ['yazyk_gruppy', 'Язык группы'], ['avtoigry', 'Автоигры: on или off'],
    ['moderatsiya', 'Статус модерации'], ['moder_vkl', 'Включить модерацию'],
    ['moder_vykl', 'Выключить модерацию'], ['pred', 'Предупредить участника'],
    ['predy', 'Количество предупреждений'], ['sbros_pred', 'Сбросить предупреждения'],
    ['udalit', 'Удалить сообщение'], ['mut', 'Ограничить участника'],
    ['pomosh', 'Помощь и команды'],
  ],
  en: [
    ['profile', 'Your personal profile'], ['language', 'Choose language: uz, ru, en'],
    ['joke', 'Daily group joke'], ['activity', 'Most active members'],
    ['riddle', 'Daily riddle'], ['rating', 'Riddle leaderboard'],
    ['debate', 'Friendly daily debate'], ['team', 'Team mini-game'],
    ['wordchain', 'Word-chain game'], ['stopchain', 'Stop word-chain'],
    ['poll', 'Group discussion poll'], ['quiz', 'Group quiz'],
    ['pulse', 'Group activity'], ['rules', 'Group rules'],
    ['group', 'Group menu'], ['groupadmin', 'Admin control panel'],
    ['grouplanguage', 'Set group language'], ['autogames', 'Automatic games: on or off'],
    ['moderation', 'Moderation status'], ['moderationon', 'Enable moderation'],
    ['moderationoff', 'Disable moderation'], ['warn', 'Warn a member'],
    ['warnings', 'Show warnings'], ['clearwarnings', 'Clear warnings'],
    ['delete', 'Delete a message'], ['restrict', 'Restrict a member'],
    ['help', 'Help and commands'],
  ],
};

export function commandsForLanguage(language) {
  const entries = COMMAND_MENU[language] || COMMAND_MENU.uz;
  return entries.map(([command, description]) => ({ command, description }));
}

export async function syncChatCommands(api, chatId, language) {
  return api.setMyCommands({
    commands: commandsForLanguage(language),
    scope: { type: 'chat', chat_id: chatId },
  });
}
