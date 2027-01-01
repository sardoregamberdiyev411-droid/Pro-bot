const COMMANDS = {
  uz: {
    '/oyin': '/games', '/guruh': '/groupmenu', '/profil': '/profile',
    '/reyting': '/reyting', '/sir': '/sir', '/yordam': '/help', '/til': '/lang',
    '/qoidalar': '/rules',
    // Old names remain supported.
    '/oyinlar': '/games', '/yashirin': '/sir', '/guruhadmin': '/groupadmin',
    '/moderatsiya': '/modstatus', '/hazillar': '/hazil',
    '/topishmoq': '/topishmoq', '/faollar': '/faollar', '/bahs': '/bahs',
    '/jamoa': '/jamoa', '/savol': '/savol', '/zanjir': '/zanjir',
    '/zanjirni_tugat': '/zanjirstop',
  },
  ru: {
    '/igra': '/games', '/gruppa': '/groupmenu', '/profil': '/profile',
    '/reiting': '/reyting', '/sekret': '/sir', '/pomosh': '/help', '/yazyk': '/lang',
    '/pravila': '/rules',
    // Old names remain supported.
    '/igry': '/games', '/upravlenie': '/groupadmin', '/moderatsiya': '/modstatus',
    '/shutka': '/hazil', '/zagadka': '/topishmoq', '/aktivnye': '/faollar',
    '/diskussiya': '/bahs', '/komanda': '/jamoa', '/opros': '/savol',
    '/cepochka': '/zanjir', '/stopcepochki': '/zanjirstop',
  },
  en: {
    '/game': '/games', '/group': '/groupmenu', '/profile': '/profile',
    '/rating': '/reyting', '/secret': '/sir', '/help': '/help', '/language': '/lang',
    '/rules': '/rules',
    // Old names remain supported.
    '/games': '/games', '/support': '/help', '/myprofile': '/profile',
    '/joke': '/hazil', '/riddle': '/topishmoq', '/activity': '/faollar',
    '/ranking': '/reyting', '/debate': '/bahs', '/team': '/jamoa',
    '/poll': '/savol', '/wordchain': '/zanjir', '/stopchain': '/zanjirstop',
    '/groupadmin': '/groupadmin', '/moderation': '/modstatus',
  },
};

export function normalizeCommand(command, language) {
  return COMMANDS[language]?.[command] || command;
}
