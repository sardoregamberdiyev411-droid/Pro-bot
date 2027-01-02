# Video Hub — Telegram Mini App namuna

Bu papka Pro-bot repozitoriyasiga qo‘shilgan, umumiy auditoriya uchun mustaqil Mini App interfeysidir. Katalog, qidiruv, kategoriya filtrlari, video tafsilotlari va Telegram Web App SDK bilan boshlang‘ich integratsiya mavjud.

## Ishga tushirish
Statik fayllarni HTTPS orqali joylashtiring va Telegram bot menyusidagi Web App tugmasiga shu manzilni ulang.

## Muhim cheklovlar
- Bu frontend namuna; haqiqiy video oqimi, ma’lumotlar bazasi va admin API ulanmagan.
- Telegram initData brauzerda tekshirilmaydi. Backend uni HMAC-SHA-256 orqali tekshirishi va foydalanuvchini server tomonda aniqlashi shart.
- Katalog ma’lumotlari demo; saqlangan videolar brauzerning localStorage xotirasida saqlanadi. Telegram WebView’da mavjudligi platforma sozlamalariga bog‘liq.
- To‘lov, obuna, PIN, foydalanuvchi rollari va media URL imzolash bu namunada yo‘q. Ularni server tomonida xavfsiz amalga oshirmasdan ishlab chiqarish muhitiga chiqarmang.
- Faqat qonuniy tarqatish huquqi mavjud va umumiy auditoriyaga mos videolardan foydalaning.

## Backend bilan integratsiya

Backend uchun tavsiya etilgan endpointlar, Telegram `initData` tekshiruvi va xavfsizlik shartlari [`API.md`](./API.md) faylida hujjatlashtirilgan. Bu hujjat API ishlayapti degani emas; backend hali yozilmagan.

## Fayllar
- index.html — sahifa va Telegram SDK ulanishi.
- styles.css — qoramtir/oranj moslashuvchan interfeys.
- app.js — demo katalog, qidiruv, kategoriya filtrlari, saqlanganlar va tafsilot oynasi.

Mavjud Pro-bot handlerlari va ma’lumotlar sxemasi o‘zgartirilmagan.