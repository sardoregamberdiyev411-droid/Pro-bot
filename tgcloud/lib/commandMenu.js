export const COMMAND_MENU = {
  uz: [
    ['profil', 'Shaxsiy profilingiz'], ['til', 'Tilni tanlash: uz, ru, en'], ['sir', 'Yashirin xabar yuborish'],
    ['hazil', 'Kunlik guruh hazili'], ['faollar', 'Guruhdagi faol a’zolar'],
    ['topishmoq', 'Kunlik topishmoq'], ['reyting', 'Topishmoq reytingi'],
    ['bahs', 'Kunlik do‘stona bahs'], ['jamoa', 'Jamoaviy mini-o‘yin'],
    ['zanjir', 'So‘z zanjiri'], ['zanjirstop', 'So‘z zanjirini to‘xtatish'],
    ['savol', 'Guruh muhokamasi'], ['quiz', 'Guruh viktorinasi'],
    ['pulse', 'Guruh faolligi'], ['qoidalar', 'Guruh odob qoidalari'],
    ['yordam', 'Buyruqlar va yordam'],
  ],
  ru: [
    ['profil', 'Личный профиль'], ['yazyk', 'Выбрать язык: uz, ru, en'], ['sekret', 'Отправить скрытое сообщение'],
    ['shutka', 'Шутка дня'], ['aktivnye', 'Активные участники'],
    ['zagadka', 'Загадка дня'], ['reiting', 'Рейтинг загадок'],
    ['diskussiya', 'Дружеская дискуссия'], ['komanda', 'Командная мини-игра'],
    ['cepochka', 'Цепочка слов'], ['stopcepochki', 'Остановить цепочку'],
    ['opros', 'Обсуждение группы'], ['quiz', 'Викторина группы'],
    ['pulse', 'Активность группы'], ['pravila', 'Правила общения'],
    ['pomosh', 'Помощь и команды'],
  ],
  en: [
    ['profile', 'Your personal profile'], ['language', 'Choose language: uz, ru, en'], ['secret', 'Send a private group message'],
    ['joke', 'Daily group joke'], ['activity', 'Most active members'],
    ['riddle', 'Daily riddle'], ['rating', 'Riddle leaderboard'],
    ['debate', 'Friendly daily debate'], ['team', 'Team mini-game'],
    ['wordchain', 'Word-chain game'], ['stopchain', 'Stop word-chain'],
    ['poll', 'Group discussion poll'], ['quiz', 'Group quiz'],
    ['pulse', 'Group activity'], ['rules', 'Group rules'],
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
