const COMMANDS = {
  uz: {
    '/oyin': '/games', '/guruh': '/groupmenu', '/profil': '/profile',
    '/reyting': '/reyting', '/sir': '/sir', '/yordam': '/help', '/til': '/lang',
    '/qoidalar': '/rules', '/chaqiruv': '/all', '/faolchaqir': '/call',
    // Old names remain supported.
    '/oyinlar': '/games', '/yashirin': '/sir', '/guruhadmin': '/groupadmin',
    '/moderatsiya': '/modstatus', '/hazillar': '/hazil',
    '/topishmoq': '/topishmoq', '/faollar': '/faollar', '/bahs': '/bahs',
    '/jamoa': '/jamoa', '/savol': '/savol', '/zanjir': '/zanjir',
    '/zanjirni_tugat': '/zanjirstop',
    '/guruh_tili': '/grouplang', '/avtooyin': '/events', '/ogohlantir': '/warn',
    '/ogohlantirishlar': '/warnings', '/ogohlantirishni_tozala': '/resetwarns',
    '/ochir': '/del', '/chekla': '/mute',
    '/moderatsiyani_yoq': '/modon', '/moderatsiyani_ochir': '/modoff',
    '/guruh_holati': '/modstatus',
  },
  ru: {
    '/igra': '/games', '/gruppa': '/groupmenu', '/profil': '/profile',
    '/reiting': '/reyting', '/sekret': '/sir', '/pomosh': '/help', '/yazyk': '/lang',
    '/pravila': '/rules', '/prizyv': '/all', '/aktivnyy_prizyv': '/call',
    // Old names remain supported.
    '/igry': '/games', '/upravlenie': '/groupadmin', '/moderatsiya': '/modstatus',
    '/shutka': '/hazil', '/zagadka': '/topishmoq', '/aktivnye': '/faollar',
    '/diskussiya': '/bahs', '/komanda': '/jamoa', '/opros': '/savol',
    '/cepochka': '/zanjir', '/stopcepochki': '/zanjirstop',
    '/yazyk_gruppy': '/grouplang', '/avtoigry': '/events', '/pred': '/warn',
    '/predy': '/warnings', '/sbros_pred': '/resetwarns',
    '/udalit': '/del', '/mut': '/mute',
    '/moder_vkl': '/modon', '/moder_vykl': '/modoff',
    '/status_moder': '/modstatus',
  },
  en: {
    '/game': '/games', '/group': '/groupmenu', '/profile': '/profile',
    '/rating': '/reyting', '/secret': '/sir', '/help': '/help', '/language': '/lang',
    '/rules': '/rules', '/call': '/call', '/all': '/all',
    // Old names remain supported.
    '/games': '/games', '/support': '/help', '/myprofile': '/profile',
    '/joke': '/hazil', '/riddle': '/topishmoq', '/activity': '/faollar',
    '/ranking': '/reyting', '/debate': '/bahs', '/team': '/jamoa',
    '/poll': '/savol', '/wordchain': '/zanjir', '/stopchain': '/zanjirstop',
    '/groupadmin': '/groupadmin', '/moderation': '/modstatus',
    '/grouplanguage': '/grouplang', '/autogames': '/events', '/warn': '/warn',
    '/warnings': '/warnings', '/clearwarnings': '/resetwarns',
    '/delete': '/del', '/restrict': '/mute',
    '/moderationon': '/modon', '/moderationoff': '/modoff',
  },
};

export function normalizeCommand(command, language) {
  return COMMANDS[language]?.[command] || command;
}
