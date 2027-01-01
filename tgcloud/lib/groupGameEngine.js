const TEXT = {
  uz: {
    detective: {
      title: '🕵️ Detektiv: So‘nggi signal',
      intro: 'Guruh tergov guruhi. Uch bosqich davomida dalillarni solishtirib, kimning hikoyasi mos kelmasligini aniqlang.',
      stages: [
        { scene: '📍 1/3 — Voqea joyida uchta iz topildi: vaqt qaydi, uzilgan aloqa va bir-biriga zid guvohlik. Qaysi yo‘nalishni tekshirasiz?', options: ['Vaqt qaydini tekshirish', 'Aloqa uzilishini tahlil qilish', 'Guvohlar gapini solishtirish'] },
        { scene: '🔎 2/3 — Yangi ma’lumot: bir guvoh vaqtni adashtirgan, aloqa qaydi esa voqea ketma-ketligini o‘zgartiradi. Qaysi dalilni asosiy deb olasiz?', options: ['Mustaqil vaqt qaydi', 'Ikki guvohning mos kelgan joyi', 'Qarama-qarshi xabar tafsiloti'] },
        { scene: '⚖️ 3/3 — Yakuniy qaror vaqti. Tergov xulosasini tanlang.', options: ['Guvohlik noto‘g‘ri talqin qilingan', 'Vaqt chizig‘ida yashirin bo‘shliq bor', 'Dalillar hozircha yetarli emas'] },
      ],
    },
    roles: {
      title: '🎭 Ishonch sinovi: Qarorlar zanjiri',
      intro: 'Har bosqichda guruh umumiy qaror qabul qiladi. Kimdir ehtiyotkor, kimdir tavakkalchi yo‘lni taklif qiladi. Ovozlar yo‘nalishni belgilaydi.',
      stages: [
        { scene: '1/3 — Guruh muhim loyiha uchun bitta reja tanlashi kerak. Qaysi yo‘l?', options: ['Hamma ma’lumotni ochish', 'Ma’lumotni kichik guruhda tekshirish', 'Tez qaror qilib boshlash'] },
        { scene: '2/3 — Rejada kelishmovchilik chiqdi. Ishonchni qanday tiklaysiz?', options: ['Har kim o‘z dalilini ko‘rsatadi', 'Vazifalarni qayta taqsimlash', 'Neytral hakam tanlash'] },
        { scene: '3/3 — So‘nggi imkoniyat: jamoa natijani qanday yakunlaydi?', options: ['Birgalikdagi kelishuv', 'Alohida rejalarni sinash', 'Ovoz ko‘pchiligi bilan qaror'] },
      ],
    },
    survival: {
      title: '🏝 Omon qolish: Cheklangan resurslar',
      intro: 'Bu xayoliy strategiya o‘yini. Guruh uch bosqichda resurs va vaqtni taqsimlaydi; qarorlar yakuniy natijaga ta’sir qiladi.',
      stages: [
        { scene: '1/3 — Xayoliy orolda resurslar cheklangan. Birinchi navbatda nimani tashkil qilasiz?', options: ['Boshpana va tartib', 'Suv zaxirasi rejasi', 'Hudud xaritasi va kuzatuv'] },
        { scene: '2/3 — Ob-havo o‘zgardi, vaqt qisqardi. Qaysi ustuvorlikni tanlaysiz?', options: ['Zaxirani tejash', 'Jamoani ikki vazifaga bo‘lish', 'Xavfsiz joyga ko‘chish rejasini tuzish'] },
        { scene: '3/3 — Guruh yakuniy qaror qiladi. Qanday yo‘l tutasiz?', options: ['Birgalikda barqaror reja', 'Tezkor, lekin tavakkalli reja', 'Resurslarni teng taqsimlash'] },
      ],
    },
    teams: {
      title: '⚔️ Jamoaviy strategiya: Uch raund',
      intro: 'Guruh bitta strategik maqsad sari ishlaydi. Har raunddagi ko‘pchilik tanlovi keyingi vaziyatni o‘zgartiradi.',
      stages: [
        { scene: '1/3 — Jamoa oldida murakkab vazifa. Qanday boshlaysiz?', options: ['Vazifalarni mutaxassislikka qarab bo‘lish', 'Bitta umumiy reja tuzish', 'Ikki kichik guruhda sinash'] },
        { scene: '2/3 — Birinchi reja kutilgan natijani bermadi. Nima qilasiz?', options: ['Strategiyani moslashtirish', 'Resurslarni qayta taqsimlash', 'Boshqa yondashuvni sinash'] },
        { scene: '3/3 — Final raund. Jamoa qanday g‘alaba qozonadi?', options: ['Aniqlik va hamkorlik', 'Tezlik va moslashuv', 'Xatarni kamaytirish'] },
      ],
    },
  },
  ru: {
    detective: { title: '🕵️ Детектив: Последний сигнал', intro: 'Группа — команда расследования. Сравните улики в трёх раундах и найдите несостыковку.', stages: [
      { scene: '📍 1/3 — Найдены запись времени, обрыв связи и противоречивые показания. Что проверим?', options: ['Запись времени', 'Обрыв связи', 'Сравнить показания'] },
      { scene: '🔎 2/3 — Один свидетель ошибся во времени, а запись связи меняет последовательность. Какая улика важнее?', options: ['Независимая запись времени', 'Совпадения в двух показаниях', 'Деталь противоречивого сообщения'] },
      { scene: '⚖️ 3/3 — Выберите итог расследования.', options: ['Показания поняли неверно', 'В хронологии есть пробел', 'Данных пока недостаточно'] },
    ] },
    roles: { title: '🎭 Испытание доверия: Цепочка решений', intro: 'На каждом этапе группа принимает общее решение. Голоса меняют направление истории.', stages: [
      { scene: '1/3 — Нужно выбрать план общего проекта. Какой путь?', options: ['Открыть всю информацию', 'Проверить данные малой группой', 'Быстро начать действовать'] },
      { scene: '2/3 — Возник спор. Как восстановить доверие?', options: ['Каждый показывает аргументы', 'Перераспределить задачи', 'Выбрать нейтрального судью'] },
      { scene: '3/3 — Как завершить проект?', options: ['Общее соглашение', 'Проверить отдельные планы', 'Решить большинством'] },
    ] },
    survival: { title: '🏝 Выживание: Ограниченные ресурсы', intro: 'Вымышленная стратегическая игра: за три этапа распределите ресурсы и время.', stages: [
      { scene: '1/3 — На вымышленном острове мало ресурсов. Что организуем сначала?', options: ['Укрытие и порядок', 'План запаса воды', 'Карту местности и наблюдение'] },
      { scene: '2/3 — Погода меняется, времени меньше. Приоритет?', options: ['Экономить запасы', 'Разделить команду на задачи', 'План безопасного перемещения'] },
      { scene: '3/3 — Финальное решение группы.', options: ['Совместный устойчивый план', 'Быстрый, но рискованный план', 'Равное распределение ресурсов'] },
    ] },
    teams: { title: '⚔️ Командная стратегия: Три раунда', intro: 'Группа движется к общей цели. Выбор большинства меняет следующий раунд.', stages: [
      { scene: '1/3 — Перед командой сложная задача. Как начать?', options: ['Разделить задачи по навыкам', 'Составить общий план', 'Проверить два подхода в малых группах'] },
      { scene: '2/3 — Первый план не сработал. Что дальше?', options: ['Адаптировать стратегию', 'Перераспределить ресурсы', 'Испробовать другой подход'] },
      { scene: '3/3 — Финальный раунд. Как победить?', options: ['Точность и сотрудничество', 'Скорость и гибкость', 'Снизить риски'] },
    ] },
  },
  en: {
    detective: { title: '🕵️ Detective: The Last Signal', intro: 'Your group is an investigation team. Compare evidence across three rounds and find the inconsistency.', stages: [
      { scene: '📍 1/3 — Three clues remain: a timestamp, a broken connection and conflicting testimony. What do you inspect?', options: ['Check the timestamp', 'Analyze the connection gap', 'Compare witness accounts'] },
      { scene: '🔎 2/3 — One witness got the time wrong; the connection log changes the sequence. Which clue matters most?', options: ['Independent timestamp', 'Overlap in two accounts', 'Detail in the conflicting message'] },
      { scene: '⚖️ 3/3 — Choose the investigation’s conclusion.', options: ['The testimony was misread', 'The timeline has a hidden gap', 'There is not enough evidence yet'] },
    ] },
    roles: { title: '🎭 Trust Test: Chain of Decisions', intro: 'The group makes a shared decision at each stage. Votes change the direction of the story.', stages: [
      { scene: '1/3 — The group must choose a plan for a shared project. Which route?', options: ['Share all information', 'Verify information in a small team', 'Make a quick start'] },
      { scene: '2/3 — A disagreement appears. How do you rebuild trust?', options: ['Everyone presents evidence', 'Redistribute responsibilities', 'Choose a neutral referee'] },
      { scene: '3/3 — How should the group finish?', options: ['Reach a shared agreement', 'Test separate plans', 'Decide by majority vote'] },
    ] },
    survival: { title: '🏝 Survival: Limited Resources', intro: 'A fictional strategy game. Allocate resources and time over three stages; choices affect the outcome.', stages: [
      { scene: '1/3 — Resources are limited on a fictional island. What comes first?', options: ['Shelter and order', 'A water reserve plan', 'A map and observation'] },
      { scene: '2/3 — Weather changes and time is short. What is the priority?', options: ['Conserve supplies', 'Split the team by tasks', 'Plan a safe relocation'] },
      { scene: '3/3 — The group makes its final decision.', options: ['A shared sustainable plan', 'A fast but risky plan', 'Equal resource allocation'] },
    ] },
    teams: { title: '⚔️ Team Strategy: Three Rounds', intro: 'The group works toward one goal. The majority choice changes the next round.', stages: [
      { scene: '1/3 — The team faces a complex task. How do you begin?', options: ['Assign tasks by strengths', 'Create one shared plan', 'Test two approaches in small teams'] },
      { scene: '2/3 — The first plan did not work as expected. What next?', options: ['Adapt the strategy', 'Redistribute resources', 'Try a different approach'] },
      { scene: '3/3 — Final round. How does the team win?', options: ['Precision and cooperation', 'Speed and flexibility', 'Reduce uncertainty'] },
    ] },
  },
};

const LABELS = {
  uz: { vote: 'Ovoz bering:', finish: '🗳 Ovoz berishni yakunlash', waiting: 'Kamida 2 xil ishtirokchi ovoz berishi kerak.', tally: 'Ovozlar', next: 'Keyingi bosqich', result: '🏁 O‘yin yakunlandi!', tie: 'Teng ovoz — jamoa murosali yo‘lni tanladi.', noVotes: 'Ovozlar teng yoki yetarli emas; guruh qarori saqlandi.', replay: '🔁 Yangi o‘yin', back: '⬅️ O‘yinlar', stages: 'Bosqich', finalNote: 'Natija uch bosqichdagi umumiy tanlovlardan shakllandi.' },
  ru: { vote: 'Ваш выбор:', finish: '🗳 Завершить голосование', waiting: 'Нужно не менее двух разных участников.', tally: 'Голоса', next: 'Следующий этап', result: '🏁 Игра завершена!', tie: 'Ничья — команда выбрала компромисс.', noVotes: 'Голосов недостаточно; решение группы сохранено.', replay: '🔁 Новая игра', back: '⬅️ Игры', stages: 'Этап', finalNote: 'Итог сформирован общим выбором в трёх раундах.' },
  en: { vote: 'Choose your move:', finish: '🗳 Close the vote', waiting: 'At least two different players must vote.', tally: 'Votes', next: 'Next stage', result: '🏁 Game complete!', tie: 'Tie — the team chose a compromise.', noVotes: 'Not enough votes; the group decision was saved.', replay: '🔁 Play again', back: '⬅️ Games', stages: 'Stage', finalNote: 'The outcome reflects the group’s choices across all three stages.' },
};

export function gameDefinition(language, kind) {
  const lang = TEXT[language] ? language : 'uz';
  return TEXT[lang][kind] || null;
}

export function shouldStartAutomaticGame(lastStartedAt, now, activeGame = null) {
  if (now - Number(lastStartedAt || 0) < 30 * 60) return false;
  if (activeGame?.status === 'active' && now - Number(activeGame.startedAt || activeGame.updatedAt || 0) < 30 * 60) return false;
  return true;
}

export function startGroupGame(language, kind) {
  if (!gameDefinition(language, kind)) return null;
  return { kind, stage: 0, votes: {}, path: [], status: 'active' };
}

export function castGroupGameVote(state, userId, option) {
  if (!state || state.status !== 'active' || !Number.isInteger(option) || option < 0 || option > 2) return null;
  const votes = { ...(state.votes || {}), [String(userId)]: option };
  return { ...state, votes };
}

export function resolveGroupGameStage(state) {
  if (!state || state.status !== 'active') return null;
  const votes = Object.values(state.votes || {});
  if (new Set(Object.keys(state.votes || {})).size < 2) return null;
  const counts = [0, 0, 0];
  for (const vote of votes) if (Number.isInteger(vote) && vote >= 0 && vote <= 2) counts[vote]++;
  const max = Math.max(...counts);
  const winners = counts.map((count, index) => count === max ? index : -1).filter((index) => index >= 0);
  const choice = winners.length === 1 ? winners[0] : 1;
  const path = [...(state.path || []), choice];
  if (state.stage >= 2) return { ...state, path, status: 'finished', votes: {}, outcome: choice };
  return { ...state, stage: state.stage + 1, path, votes: {} };
}

function branchedScene(language, state, original) {
  if (state.stage === 0) return original;
  const lang = TEXT[language] ? language : 'uz';
  const previous = state.path?.[state.stage - 1] ?? 1;
  const branches = {
    uz: [
      ['Oldingi qaroringiz tekshiruv yo‘nalishini o‘zgartirdi: endi dastlabki taxminni qayta baholang.', 'Oldingi qaroringiz guruhni ehtiyotkor yo‘lga olib keldi: mavjud ma’lumotni chuqurroq tekshiring.', 'Oldingi qaroringiz tezkor yo‘lni tanladi: endi kutilmagan oqibatni hisobga oling.'],
      ['Avvalgi tanlovingiz yangi imkoniyat ochdi. Yakuniy qarorni dalillar bilan mustahkamlang.', 'Avvalgi tanlovingiz muvozanatni saqladi. Endi kelishuvning zaif joyini ko‘rib chiqing.', 'Avvalgi tanlovingiz yangi tavakkal tug‘dirdi. Endi jamoa oqibatni qanday boshqarishini hal qiling.'],
    ],
    ru: [
      ['Предыдущий выбор изменил ход проверки: пересмотрите первоначальную версию.', 'Предыдущий выбор привёл к осторожному пути: изучите имеющиеся данные глубже.', 'Предыдущий выбор ускорил события: учтите неожиданные последствия.'],
      ['Ваш прошлый выбор открыл новую возможность. Подкрепите финальное решение фактами.', 'Прошлый выбор сохранил баланс. Проверьте слабые места договорённости.', 'Прошлый выбор добавил риск. Решите, как команда справится с последствиями.'],
    ],
    en: [
      ['Your previous choice changed the investigation. Reconsider the initial assumption.', 'Your previous choice took a cautious route. Examine the available evidence more closely.', 'Your previous choice accelerated events. Account for an unexpected consequence.'],
      ['Your earlier choice opened a new opportunity. Support the final decision with evidence.', 'Your earlier choice preserved balance. Examine the weak point in the agreement.', 'Your earlier choice introduced a new risk. Decide how the team will handle it.'],
    ],
  };
  return `${original}\n\n↳ ${branches[lang][state.stage - 1][previous]}`;
}

export function renderGroupGame(language, state) {
  const lang = TEXT[language] ? language : 'uz';
  const labels = LABELS[lang];
  const definition = gameDefinition(lang, state.kind);
  if (!definition) return null;
  if (state.status === 'finished') {
    const summary = state.path.map((choice, index) => `${index + 1}️⃣ ${definition.stages[index].options[choice]}`).join('\n');
    return { text: `${definition.title}\n\n${labels.result}\n${summary}\n\n${labels.finalNote}`, keyboard: [[{ text: labels.replay, callback_data: `story:start:${state.kind}` }]] };
  }
  const originalStage = definition.stages[state.stage];
  const stage = { ...originalStage, scene: branchedScene(lang, state, originalStage.scene) };
  const voteCount = Object.keys(state.votes || {}).length;
  return {
    text: `${definition.title}\n\n${definition.intro}\n\n${labels.stages} ${state.stage + 1}/3\n${stage.scene}\n\n${labels.vote} ${voteCount}`,
    keyboard: [
      ...stage.options.map((option, index) => [{ text: option, callback_data: `story:vote:${state.kind}:${index}` }]),
      [{ text: labels.finish, callback_data: `story:resolve:${state.kind}` }],
    ],
  };
}
