# Mini App API shartnomasi

Bu hujjat frontend namunasini keyinchalik backendga ulash uchun mo‘ljallangan. Hozircha endpointlar mavjud emas va hech qanday serverga so‘rov yuborilmaydi.

## Umumiy talablar

- Barcha API manzillari HTTPS bo‘lishi shart.
- Telegram Web App `initData` qiymati faqat serverda Telegram bot tokeni bilan HMAC-SHA-256 orqali tekshiriladi. `initDataUnsafe` autentifikatsiya uchun ishonchli manba emas.
- Tekshiruvda `auth_date` muddati ham tekshiriladi; eskirgan yoki noto‘g‘ri imzoli so‘rov rad etiladi.
- Foydalanuvchi identifikatori so‘rov tanasidan olinmaydi; tekshirilgan Telegram ma’lumotidan serverda aniqlanadi.
- Barcha yozish amallarida egasi tekshiruvi va so‘rovlar tezligini cheklash bo‘lishi kerak.
- Media fayllar ommaviy doimiy URL orqali tarqatilmaydi. Ruxsat tekshiruvidan so‘ng muddati qisqa imzolangan manzil beriladi.
- Katalogga faqat tarqatish huquqi mavjud va umumiy auditoriyaga mos materiallar kiritiladi.

## Endpointlar

### `POST /api/auth/telegram`

So‘rov:
```json
{ "initData": "<Telegram Web App initData>" }
```

Javob:
```json
{
  "user": { "id": "internal-user-id", "displayName": "Foydalanuvchi" },
  "session": { "expiresAt": "ISO-8601" }
}
```

Server imzoni tekshiradi va xavfsiz sessiya cookie yoki qisqa muddatli token qaytaradi. Bot tokeni hech qachon frontendga yuborilmaydi.

### `GET /api/videos?query=&category=&cursor=`

Javob:
```json
{
  "items": [
    {
      "id": "video-id",
      "title": "Video nomi",
      "category": "Ta’lim",
      "year": 2026,
      "durationSeconds": 720,
      "description": "Qisqa tavsif",
      "posterUrl": "https://cdn.example/poster.webp"
    }
  ],
  "nextCursor": null
}
```

Server faqat e’lon qilingan, ko‘rishga ruxsat etilgan videolarni qaytaradi. Qidiruv va sahifalash server tomonida bajariladi.

### `GET /api/videos/:id`

Bitta video tafsilotlarini qaytaradi. Noma’lum yoki e’lon qilinmagan ID uchun `404`.

### `POST /api/videos/:id/playback`

Autentifikatsiyalangan foydalanuvchi uchun ko‘rish huquqini tekshiradi va qisqa muddatli playback token yoki imzolangan media URL qaytaradi. Klient yuborgan `userId`, davomiylik yoki ruxsat bayroqlariga ishonilmaydi.

### `GET /api/me/favorites`

Joriy foydalanuvchining saqlangan video ID ro‘yxati.

### `PUT /api/me/favorites/:videoId`

Videoni saqlanganlarga qo‘shadi. Takroriy so‘rov idempotent bo‘lishi kerak.

### `DELETE /api/me/favorites/:videoId`

Videoni saqlanganlardan olib tashlaydi. Takroriy so‘rov xatoga olib kelmasligi kerak.

## Standart xato formati

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Sessiya yaroqsiz yoki muddati tugagan."
  }
}
```

Kutiladigan HTTP holatlari: `400` noto‘g‘ri so‘rov, `401` autentifikatsiya yo‘q, `403` ruxsat yo‘q, `404` topilmadi, `429` tezlik limiti, `500` ichki xato.

## Amalga oshirish holati

- [x] Frontend demo katalogi, qidiruv va kategoriya filtrlari.
- [x] Saqlangan videolarni brauzer xotirasida saqlash.
- [x] Telegram Web App SDK boshlang‘ich ulanishi.
- [ ] Backend endpointlari.
- [ ] Telegram `initData` server tekshiruvi.
- [ ] Ma’lumotlar bazasi va foydalanuvchi sessiyalari.
- [ ] Media saqlash, ruxsat tekshiruvi va playback.
- [ ] Server bilan integratsiya va integratsion testlar.
