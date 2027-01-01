# Pro-bot

Telegram guruhlari uchun tabiiy muloqot, guruh boshqaruvi va maxfiy foydalanuvchi profillariga mo‘ljallangan bot.

## Platforma

Loyiha Telegram Serverless uchun JavaScript modullari asosida quriladi. Serverless muhiti V8 sandbox, Telegram Bot API va SQLite asosidagi ma’lumotlar bazasini taqdim etadi.

## Hozirgi bosqich

- O‘zbek, rus va ingliz tillari uchun asos.
- Shaxsiy chatda foydalanuvchi profili va til sozlamasi.
- Guruhlar va foydalanuvchilar faolligi bo‘yicha maxfiy hisoblagichlar.
- Egasi uchun shaxsiy admin statistikasi.\n- `/pulse` buyrug‘i orqali guruhdagi umumiy faollik hisoblagichiga asoslangan qisqa javob (UZ/RU/EN).
- Xabarlarning to‘liq matni standart holatda saqlanmaydi.

## Ishga tushirish

1. @BotFather ichida bot uchun Serverless funksiyasini yoqing.
2. `npx tgcloud status` bilan loyiha holatini tekshiring.
3. `npx tgcloud login` orqali Serverless CLI tokenini ulang.
4. `npx tgcloud run handlers/message` bilan handlerni sinang.
5. `npx tgcloud push`, so‘ng `npx tgcloud migrate` bajaring.

`tgcloud migrate` ma’lumotlar bazasi o‘zgarishlarini qo‘llashdan oldin tasdiq so‘raydi.

## Muhim

`tgcloud/lib/config.js` ichidagi `OWNER_USER_ID` qiymatini bot egasining raqamli Telegram ID raqamiga almashtirish kerak. Bot tokeni yoki Serverless CLI maxfiy tokenini repozitoriyga joylamang.

## Hozirgi cheklovlar\n\n`/pulse` hozircha guruhdagi jami hisoblangan xabarlar sonidan foydalanadi; kunlik yoki soatlik faollik tahlili emas. Ichki hazillarni avtomatik o‘rganish, trend memlarini qidirish, o‘yinlar va moderatsiya qoidalari hali qo‘shilmagan.\n\n## Maxfiylik

Bot faollik hisoblagichlari va texnik hodisalarni qayd etadi. Shaxsiy profil faqat profil egasiga ko‘rsatiladi. Guruh xabarlarining to‘liq matni standart holatda arxivlanmaydi.
