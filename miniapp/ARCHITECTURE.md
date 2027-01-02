# Arxitektura

## Komponentlar

1. Telegram Mini App frontend: katalog, qidiruv, kategoriya filtri, video tafsiloti va saqlanganlar.
2. Express backend: Telegram `initData` tekshiruvi, katalog API’si, foydalanuvchi sevimlilari.
3. Prisma + SQLite: mahalliy ishlab chiqish uchun. Ishlab chiqarishda PostgreSQL tavsiya etiladi.
4. Media xizmati: keyingi bosqichda alohida private storage va muddati qisqa imzolangan playback URL.

## So‘rov oqimi

Frontend Telegram Web App’dan olingan `initData` ni `Authorization: tma <initData>` sarlavhasida yuboradi. Backend HMAC-SHA-256 va `auth_date` muddatini tekshiradi, foydalanuvchini tekshirilgan Telegram ma’lumotidan aniqlaydi. Hech bir endpoint `userId` ni klientdan qabul qilmaydi.

## API

- `GET /api/health` — xizmat holati.
- `GET /api/videos?query=&category=&cursor=&limit=` — katalog.
- `GET /api/videos/:id` — video tafsiloti.
- `GET /api/me/favorites` — joriy foydalanuvchining saqlanganlari.
- `PUT /api/me/favorites/:videoId` — saqlanganlarga qo‘shish.
- `DELETE /api/me/favorites/:videoId` — saqlanganlardan olib tashlash.

## Keyingi bosqichlar

- Telegram bot menyusiga Web App tugmasini ulash.
- Admin roli va server tomondagi ruxsatlar.
- Media yuklash, moderatsiya, private storage va playback.
- Integratsion testlar, monitoring va production deploy.
