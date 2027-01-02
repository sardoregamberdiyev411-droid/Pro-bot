const CHALLENGES = {
  uz: [
    { intro: '🤝 Bugungi jamoaviy sinov: guruh bo‘lib bitta vazifani tanlang. Ovoz berish 5 daqiqa davom etadi.', question: 'Qaysi vazifani birgalikda bajaramiz?', options: ['Bir-birimizga 3 ta topishmoq beramiz', 'Har kim bittadan qiziq fakt aytadi', 'Birgalikda 10 ta so‘zdan hikoya tuzamiz'] },
    { intro: '🧠 Bugun navbat jamoaviy ijodga. Bitta variantni tanlang va keyin chatda bajaring!', question: 'Guruhning bugungi ijodiy vazifasi?', options: ['3 gapda kulgili hikoya', 'Bir mavzuda 5 ta fikr', 'Bir-birimizga 5 ta savol'] },
    { intro: '⚡ Mini-sinov boshlandi! Ovoz berishdan keyin tanlangan vazifani guruh bo‘lib bajaring.', question: 'Qaysi tezkor sinovni tanlaymiz?', options: ['Topishmoq navbati', 'So‘z zanjiri', 'Fakt yoki yolg‘on'] },
    { intro: '🧩 Mantiqiy raund: guruh bir yechimni tanlaydi va sababini izohlaydi.', question: 'Murakkab vazifani qanday boshlaymiz?', options: ['Shartlarni qismlarga ajratamiz', 'Taxminlarni tekshiramiz', 'Bir nechta reja tuzamiz'] },
    { intro: '🔎 Tahlil sinovi: tanlovdan keyin guruh dalillarini yozadi.', question: 'Qaysi ma’lumotga ko‘proq ishonamiz?', options: ['Bir nechta mustaqil manbaga', 'Aniq o‘lchov natijasiga', 'Takroriy kuzatuvga'] },
    { intro: '🤝 Hamkorlik raundi: har bir a’zo bitta foydali taklif beradi.', question: 'Vazifalarni qanday taqsimlaymiz?', options: ['Ko‘nikmaga qarab', 'Navbat bilan', 'Kichik jamoalarga bo‘lib'] },
    { intro: '🧠 Strategik sinov: tanlangan reja uchun xavf va foydani muhokama qiling.', question: 'Qaror qabul qilishda nimani ustun qo‘yamiz?', options: ['Uzoq muddatli foydani', 'Tez natijani', 'Xatarni kamaytirishni'] },
    { intro: '🗺 Rejalashtirish raundi: guruh umumiy maqsadga yo‘l tanlaydi.', question: 'Kutilmagan muammo chiqsa nima qilamiz?', options: ['Rejani moslashtiramiz', 'Zaxira rejaga o‘tamiz', 'Vazifalarni qayta bo‘lamiz'] },
  ],
  ru: [
    { intro: '🤝 Командное задание дня: выберите одну общую задачу. Голосование длится 5 минут.', question: 'Какое задание выполним вместе?', options: ['Зададим друг другу 3 загадки', 'Каждый поделится интересным фактом', 'Составим историю из 10 слов'] },
    { intro: '🧠 Сегодня время командного творчества. Выберите вариант и выполните его в чате!', question: 'Творческое задание группы?', options: ['Смешная история в 3 предложениях', '5 мнений на одну тему', 'Зададим друг другу 5 вопросов'] },
    { intro: '⚡ Мини-испытание началось! После голосования выполните выбранное задание вместе.', question: 'Какое быстрое испытание выберем?', options: ['Эстафета загадок', 'Цепочка слов', 'Факт или ложь'] },
    { intro: '🧩 Логический раунд: выберите подход и объясните причину.', question: 'С чего начать сложную задачу?', options: ['Разделить условия на части', 'Проверить предположения', 'Составить несколько планов'] },
    { intro: '🔎 Раунд анализа: после выбора приведите аргументы.', question: 'Какому источнику данных доверять больше?', options: ['Нескольким независимым источникам', 'Точному измерению', 'Повторным наблюдениям'] },
    { intro: '🤝 Командный раунд: каждый предлагает один полезный шаг.', question: 'Как распределить задачи?', options: ['По навыкам', 'По очереди', 'На небольшие команды'] },
    { intro: '🧠 Стратегическое испытание: обсудите пользу и риски выбранного плана.', question: 'Что важнее при принятии решения?', options: ['Долгосрочная польза', 'Быстрый результат', 'Снижение риска'] },
    { intro: '🗺 Раунд планирования: выберите путь к общей цели.', question: 'Что делать при неожиданной проблеме?', options: ['Адаптировать план', 'Перейти к запасному плану', 'Перераспределить задачи'] },
  ],
  en: [
    { intro: '🤝 Today’s team challenge: choose one task to do together. Voting stays open for 5 minutes.', question: 'Which task should we do together?', options: ['Ask each other 3 riddles', 'Everyone shares one interesting fact', 'Build a story using 10 words'] },
    { intro: '🧠 Time for a group creativity round. Pick an option, then do it in the chat!', question: 'Today’s creative group task?', options: ['A funny story in 3 sentences', '5 opinions on one topic', 'Ask each other 5 questions'] },
    { intro: '⚡ The mini-challenge is on! After voting, complete the selected task together.', question: 'Which quick challenge do we choose?', options: ['Riddle relay', 'Word chain', 'Fact or fiction'] },
    { intro: '🧩 Logic round: choose an approach and explain the reasoning.', question: 'How should we begin a complex task?', options: ['Break conditions into parts', 'Test assumptions', 'Draft several plans'] },
    { intro: '🔎 Analysis round: support your choice with evidence.', question: 'Which information should carry more weight?', options: ['Several independent sources', 'A precise measurement', 'Repeated observations'] },
    { intro: '🤝 Team round: every member contributes one useful step.', question: 'How should tasks be assigned?', options: ['By skill', 'In rotation', 'Across small teams'] },
    { intro: '🧠 Strategy challenge: discuss the benefits and risks of the chosen plan.', question: 'What should guide the decision?', options: ['Long-term value', 'Fast results', 'Risk reduction'] },
    { intro: '🗺 Planning round: choose a route toward one shared goal.', question: 'What should the team do when an unexpected problem appears?', options: ['Adapt the plan', 'Use a backup plan', 'Redistribute tasks'] },
  ],
};

export function dailyGroupChallenge(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = CHALLENGES[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  const item = items[index];
  return { ...item, options: [...item.options] };
}
