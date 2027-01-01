# Pro-bot

Telegram guruhlari uchun tabiiy muloqot, guruh boshqaruvi va maxfiy foydalanuvchi profillariga mo‘ljallangan bot.

## Platforma

Loyiha Telegram Serverless uchun JavaScript modullari asosida quriladi. Serverless muhiti V8 sandbox, Telegram Bot API va SQLite asosidagi ma’lumotlar bazasini taqdim etadi.

## Hozirgi imkoniyatlar

- O‘zbek, rus va ingliz tillari; `/start` oynasida tilni inline tugmalar orqali tanlash.
- Shaxsiy chatda foydalanuvchi profili va til sozlamasi.
- Guruhga yangi qo‘shilgan a’zolarni Telegram tiliga mos kutib olish.
- `/rules` orqali uch tilda guruh odob qoidalari.
- Guruhlar va foydalanuvchilar faolligi bo‘yicha hisoblagichlar.
- Egasi uchun shaxsiy admin statistikasi: umumiy foydalanuvchilar, guruhlar, guruh xabarlari, oxirgi 7 kunlik faollik, 30 kundan ortiq nofaol foydalanuvchilar va til taqsimoti.
- `/pulse` orqali guruhning joriy UTC kunidagi faollik darajasini ko‘rsatish.
- Botga bevosita murojaat qilinganda yoki uning xabariga javob berilganda qisqa javoblar; username to‘liq mosligi tekshiriladi, email va URL ichidagi o‘xshash matnlar murojaat hisoblanmaydi.
- Botga murojaat qilinganda salomlashish, hol-ahvol, minnatdorchilik, zerikish, kelishuv, e’tiroz, xayrlashuv va chaqiriqlarga uch tilda javob berish; faqat joriy xabar tahlil qilinadi, matn saqlanmaydi.\n- Joriy xabardagi so‘zlar va belgilar asosida hazilona yoki jiddiy ohangni ajratish; matn saqlanmaydi.
- Guruhdagi bitta xabarda haddan tashqari ko‘p havola/belgilash, takroriy so‘z, belgilar oqimi yoki juda uzun matnni aniqlash; botda xabarni o‘chirish huquqi bo‘lsa, shubhali xabarni o‘chirish, aks holda ogohlantirish.
- Guruh administratorlari uchun `/groupadmin`, `/modstatus`, `/modon`, `/modoff`, `/grouplang`, `/events`, `/warn`, `/warnings`, `/resetwarns`, `/del` va `/mute` boshqaruv buyruqlari; har bir amal oldidan administrator huquqi tekshiriladi.
- Guruh a’zolariga ogohlantirish hisoblagichi, xabarni javob orqali o‘chirish va 1–1440 daqiqaga vaqtinchalik yozish cheklovi.
- Avtomatik guruh tadbirlari: faol guruhlarda O‘zbekiston vaqti bilan 09:00–22:00 oralig‘ida taxminan har 4–5 soatda viktorina, so‘rov, topishmoq, hazil yoki munozara.
- `/hazil` orqali o‘zbek, rus va ingliz tillarida kunlik guruh hazili.
- `/bahs` orqali har kuni yangilanadigan do‘stona munozara mavzusi; ishtirokchilar ikki qarashdan birini tanlab, fikrini izohlaydi.\n- `/jamoa` orqali har kuni yangilanadigan jamoaviy mini-sinov; guruh 5 daqiqalik anonim bo‘lmagan ovoz berishda vazifani tanlaydi.\n- `/zanjir` orqali guruh a’zolari navbat bilan so‘z zanjiri o‘ynaydi; keyingi so‘z oldingi so‘zning oxirgi harfi bilan boshlanadi, ketma-ket ikki yurish bir kishiga berilmaydi va 10 daqiqa harakatsizlikdan keyin o‘yin eskiradi.
- `/faollar` orqali shu guruhdagi eng faol 10 a’zo; faqat ism va xabarlar soni hisoblanadi, xabar matni saqlanmaydi.
- `/topishmoq` orqali kunlik topishmoq, to‘g‘ri javob uchun har bir foydalanuvchiga kuniga bir ball; `/reyting` orqali guruhning eng faol topishmoq yechuvchilari.
- Har bir foydalanuvchining har bir guruhdagi xabar tezligini 10 soniyalik oynada hisoblash; 8 ta xabardan oshganda 30 soniyada ko‘pi bilan bir marta ogohlantirish.
- Xabarlarning to‘liq matni standart holatda saqlanmaydi. Til tugmalari `callback_query` handleri orqali foydalanuvchining til sozlamasini saqlaydi.

## Ishga tushirish

1. @BotFather ichida bot uchun Serverless funksiyasini yoqing.
2. `npx tgcloud status` bilan loyiha holatini tekshiring.
3. `npx tgcloud login` orqali Serverless CLI tokenini ulang.
4. `npx tgcloud run handlers/message` bilan handlerni sinang.
5. `npx tgcloud push`, so‘ng `npx tgcloud migrate` bajaring.

`tgcloud migrate` ma’lumotlar bazasi o‘zgarishlarini qo‘llashdan oldin tasdiq so‘raydi.

## Sozlash va maxfiylik

`tgcloud/lib/config.js` ichidagi `OWNER_USER_ID` qiymatini bot egasining raqamli Telegram ID raqamiga, `BOT_USERNAME` qiymatini esa bot username'iga (`@` belgisiz) almashtiring. Bot tokeni yoki Serverless CLI maxfiy tokenini repozitoriyga joylamang. Guruhdagi barcha xabarlarni ko‘rish va moderatsiya qilish uchun BotFather’da Group Privacy o‘chirilgan bo‘lishi, bot esa administrator sifatida xabarlarni o‘chirish va a’zolarni cheklash huquqlariga ega bo‘lishi kerak.

Bot faollik hisoblagichlari va texnik hodisalarni qayd etadi. Shaxsiy profil faqat profil egasiga ko‘rsatiladi. Guruh xabarlarining to‘liq matni standart holatda arxivlanmaydi.

## Hozirgi cheklovlar

`/modon`, `/modoff` va `/modstatus` guruh administratorlari uchun. `/modoff` spam va tezlik bo‘yicha avtomatik tekshiruvni o‘chiradi. Moderatsiya yoqilganida aniqlangan spam yoki haddan tashqari tez yuborilgan xabar botda o‘chirish huquqi bo‘lsa o‘chiriladi; huquq bo‘lmasa ogohlantirish yuboriladi. 

`/pulse` UTC bo‘yicha kunlik hisoblagichdan foydalanadi; u hali soatlik yoki oxirgi 24 soatlik tahlil emas. Ichki hazillarni avtomatik o‘rganish, trend memlarini qidirish, kengaytirilgan guruh o‘yinlari va administrator tasdig‘iga asoslangan o‘chirish/cheklash moderatsiyasi hali qo‘shilmagan. Spam tekshiruvi hozircha faqat bitta xabarning o‘zidagi aniq naqshlarni ko‘radi; foydalanuvchilar orasidagi takroriy matnni saqlamaydi. Tezlik hisoblagichi faqat chat/foydalanuvchi identifikatori, vaqt oynasi va sonni saqlaydi; xabarni o‘chirmaydi. Hisoblagich, guruh moderatsiya sozlamalari, topishmoq reytingi va guruh a’zolari faolligi va so‘z zanjiri jadvallari uchun ma’lumotlar bazasi migratsiyasi kerak. Moderatsiya sozlamasi yozilmagan guruhlarda ogohlantirishlar sukut bo‘yicha yoqilgan. Hozirgi murojaat javoblari kichik qoida to‘plamiga asoslanadi; ular hali katta til modeli bilan yaratilmaydi.


## Maxfiy xabarlar bo‘yicha muhim cheklov

Telegram guruhida foydalanuvchi yuborgan oddiy xabarni keyinchalik faqat jo‘natuvchi va tanlangan bitta a’zoga ko‘rinadigan qilish Bot API orqali qo‘llab-quvvatlanmaydi. Xabar guruhga yuborilgan zahoti guruh a’zolariga ko‘rinadi. Callback oynasi faqat tugmani bosgan odamga ko‘rinadi, ammo matnni guruhga yuborishdan oldin yashirin qabul qilish mexanizmi emas. Shu sababli hozircha bunday maxfiylikni va’da qiladigan tugma qo‘shilmadi.
