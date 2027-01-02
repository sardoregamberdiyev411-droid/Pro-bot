# Video Hub Mini App

Telegram ichida ishlaydigan, umumiy auditoriyaga mo‘ljallangan video katalog. Bu loyiha Pro-bot’dan alohida ishga tushadi: botning `tgcloud/` runtime fayllari o‘zgartirilmaydi.

## Tuzilma

- `frontend/` — Telegram Web App interfeysi.
- `backend/` — Express API va Telegram `initData` tekshiruvi.
- `backend/prisma/` — ma’lumotlar modeli.
- `.env.example` — backend sozlamalari namunasi.

## Talablar

Node.js 20 yoki undan yangi versiya, npm va SQLite (mahalliy ishlab chiqish uchun).

## Ishga tushirish

1. `cd miniapp/backend && cp .env.example .env`
2. `.env` ichida `BOT_TOKEN` va `FRONTEND_ORIGIN` qiymatlarini sozlang. Bot tokenini hech qachon frontendga qo‘ymang yoki GitHub’ga yubormang.
3. `npm install`
4. `npx prisma generate && npx prisma migrate dev --name init`
5. `npm run dev`
7. Frontend’ni HTTPS statik hostingga joylashtiring va `frontend/config.js` dagi `VIDEO_HUB_API_BASE` qiymatini backend manziliga sozlang.

## Xavfsizlik

Backend har bir API so‘rovida Telegram `initData` imzosini tekshiradi. Frontend yuborgan foydalanuvchi ID’si ishonchli hisoblanmaydi. API’da so‘rovlar tezligi cheklangan, kiruvchi parametrlar tekshiriladi. Katalogga faqat qonuniy tarqatish huquqi bor, umumiy auditoriyaga mos videolar joylashtirilishi kerak.

## Hozirgi bosqich

Bu qayta qurilgan boshlang‘ich loyiha. Video katalogi va saqlanganlar API’si uchun backend skeleti mavjud. Real media hosting, transkodlash, to‘lovlar, obuna boshqaruvi va administrator paneli hali alohida bosqichlarda ishlab chiqiladi. Ishlab chiqarishga chiqarishdan oldin testlar, HTTPS, maxfiy kalitlar va hosting sozlanishi shart.
