const DEBATES = {
  uz: [
    { topic: 'Do‘stlar bilan sayohat qilish yaxshimi yoki yolg‘iz?', left: 'Jamoa bilan — xotiralar ko‘proq!', right: 'Yolg‘iz — erkinlik ko‘proq!' },
    { topic: 'Kitob o‘qishmi yoki film ko‘rish?', left: 'Kitob — tasavvur kuchliroq!', right: 'Film — voqea jonliroq!' },
    { topic: 'Erta turishmi yoki kech ishlash?', left: 'Erta tong — kun uzunroq!', right: 'Kechki vaqt — tinchroq!' },
    { topic: 'Reja bilan yashashmi yoki spontan qarorlarmi?', left: 'Reja — tartib va aniqlik!', right: 'Spontanlik — kutilmagan imkoniyat!' },
    { topic: 'Shahar hayotimi yoki tabiat qo‘ynimi?', left: 'Shahar — imkoniyatlar ko‘p!', right: 'Tabiat — xotirjamlik ko‘p!' },
    { topic: 'Onlayn ta’limmi yoki an’anaviy darsmi?', left: 'Onlayn — vaqt va joy erkinligi!', right: 'An’anaviy — jonli muloqot!' },
    { topic: 'Jamoaviy loyiha yoki mustaqil ish?', left: 'Jamoa — turli qarashlar!', right: 'Mustaqil ish — to‘liq mas’uliyat!' },
    { topic: 'Yangi g‘oyani darhol sinashmi yoki avval rejalashmi?', left: 'Tez sinov — tez o‘rganish!', right: 'Reja — kamroq xato!' },
    { topic: 'Kitobni qog‘ozda o‘qishmi yoki elektron formatdami?', left: 'Qog‘oz — diqqatni jamlaydi!', right: 'Elektron — qulay va ixcham!' },
    { topic: 'Muammoni yolg‘iz tahlil qilishmi yoki jamoada?', left: 'Yolg‘iz — chuqur fikrlash!', right: 'Jamoa — ko‘proq yechim!' },
  ],
  ru: [
    { topic: 'Лучше путешествовать с друзьями или одному?', left: 'С компанией — больше воспоминаний!', right: 'Одному — больше свободы!' },
    { topic: 'Что лучше: читать книгу или смотреть фильм?', left: 'Книга — больше воображения!', right: 'Фильм — история оживает!' },
    { topic: 'Ранний подъём или поздняя работа?', left: 'Утро — день длиннее!', right: 'Вечер — спокойнее!' },
    { topic: 'Жить по плану или принимать спонтанные решения?', left: 'План — порядок и ясность!', right: 'Спонтанность — неожиданные возможности!' },
    { topic: 'Городская жизнь или природа?', left: 'Город — больше возможностей!', right: 'Природа — больше спокойствия!' },
    { topic: 'Онлайн-обучение или занятия в классе?', left: 'Онлайн — свобода времени и места!', right: 'Класс — живое общение!' },
    { topic: 'Командный проект или самостоятельная работа?', left: 'Команда — разные взгляды!', right: 'Самостоятельно — полная ответственность!' },
    { topic: 'Сразу проверять новую идею или сначала планировать?', left: 'Быстрый тест — быстрое обучение!', right: 'План — меньше ошибок!' },
    { topic: 'Бумажная книга или электронный формат?', left: 'Бумага — легче сосредоточиться!', right: 'Электронный формат — удобнее!' },
    { topic: 'Анализировать проблему одному или вместе?', left: 'Один — глубже размышляешь!', right: 'Вместе — больше решений!' },
  ],
  en: [
    { topic: 'Travel with friends or travel solo?', left: 'With friends — more memories!', right: 'Solo — more freedom!' },
    { topic: 'Reading a book or watching a movie?', left: 'Books — more imagination!', right: 'Movies — stories come alive!' },
    { topic: 'Early mornings or late nights?', left: 'Mornings — a longer day!', right: 'Late nights — more quiet!' },
    { topic: 'Planning everything or being spontaneous?', left: 'Planning — structure and clarity!', right: 'Spontaneity — unexpected opportunities!' },
    { topic: 'City life or living close to nature?', left: 'City — more opportunities!', right: 'Nature — more peace!' },
    { topic: 'Online learning or classroom lessons?', left: 'Online — freedom of time and place!', right: 'Classroom — live interaction!' },
    { topic: 'Team project or independent work?', left: 'Teamwork — different perspectives!', right: 'Independent work — full ownership!' },
    { topic: 'Test a new idea immediately or plan first?', left: 'Quick tests — faster learning!', right: 'Planning — fewer mistakes!' },
    { topic: 'Paper books or digital reading?', left: 'Paper — easier to focus!', right: 'Digital — convenient and compact!' },
    { topic: 'Analyze a problem alone or together?', left: 'Alone — deeper reflection!', right: 'Together — more solutions!' },
  ],
};

export function dailyDebate(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = DEBATES[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  return { ...items[index] };
}
