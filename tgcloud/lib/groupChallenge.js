const CHALLENGES = {
  uz: [
    { intro: '🤝 Bugungi jamoaviy sinov: guruh bo‘lib bitta vazifani tanlang. Ovoz berish 5 daqiqa davom etadi.', question: 'Qaysi vazifani birgalikda bajaramiz?', options: ['Bir-birimizga 3 ta topishmoq beramiz', 'Har kim bittadan qiziq fakt aytadi', 'Birgalikda 10 ta so‘zdan hikoya tuzamiz'] },
    { intro: '🧠 Bugun navbat jamoaviy ijodga. Bitta variantni tanlang va keyin chatda bajaring!', question: 'Guruhning bugungi ijodiy vazifasi?', options: ['3 gapda kulgili hikoya', 'Bir mavzuda 5 ta fikr', 'Bir-birimizga 5 ta savol'] },
    { intro: '⚡ Mini-sinov boshlandi! Ovoz berishdan keyin tanlangan vazifani guruh bo‘lib bajaring.', question: 'Qaysi tezkor sinovni tanlaymiz?', options: ['Topishmoq navbati', 'So‘z zanjiri', 'Fakt yoki yolg‘on'] },
  ],
  ru: [
    { intro: '🤝 Командное задание дня: выберите одну общую задачу. Голосование длится 5 минут.', question: 'Какое задание выполним вместе?', options: ['Зададим друг другу 3 загадки', 'Каждый поделится интересным фактом', 'Составим историю из 10 слов'] },
    { intro: '🧠 Сегодня время командного творчества. Выберите вариант и выполните его в чате!', question: 'Творческое задание группы?', options: ['Смешная история в 3 предложениях', '5 мнений на одну тему', 'Зададим друг другу 5 вопросов'] },
    { intro: '⚡ Мини-испытание началось! После голосования выполните выбранное задание вместе.', question: 'Какое быстрое испытание выберем?', options: ['Эстафета загадок', 'Цепочка слов', 'Факт или ложь'] },
  ],
  en: [
    { intro: '🤝 Today’s team challenge: choose one task to do together. Voting stays open for 5 minutes.', question: 'Which task should we do together?', options: ['Ask each other 3 riddles', 'Everyone shares one interesting fact', 'Build a story using 10 words'] },
    { intro: '🧠 Time for a group creativity round. Pick an option, then do it in the chat!', question: 'Today’s creative group task?', options: ['A funny story in 3 sentences', '5 opinions on one topic', 'Ask each other 5 questions'] },
    { intro: '⚡ The mini-challenge is on! After voting, complete the selected task together.', question: 'Which quick challenge do we choose?', options: ['Riddle relay', 'Word chain', 'Fact or fiction'] },
  ],
};

export function dailyGroupChallenge(language = 'uz', seed = Date.now()) {
  const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
  const items = CHALLENGES[lang];
  const index = Math.abs(Number(seed) || 0) % items.length;
  const item = items[index];
  return { ...item, options: [...item.options] };
}
