# Kampüs Etkinlik API – Backend

Express.js + MongoDB (Mongoose) ile yazılmış REST API. Sprint 9 ile **tam CRUD**: etkinlikler listelenir, aranır, filtrelenir, eklenir, güncellenir (PATCH) ve silinir (DELETE); yaklaşan etkinlikler ayrı listelenir. Kayıtlar MongoDB'de tutulduğu için sunucu yeniden başlasa da kalır.

## Kurulum

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI'yi kendi bağlantı adresinle değiştir
npm run seed           # 6 örnek etkinliği MongoDB'ye yükler
npm run dev            # geliştirme sunucusu (nodemon) → http://localhost:3000
# veya
npm start              # üretim sunucusu
```

Başarılı açılış:

```
MongoDB bağlandı (Atlas): kampus-etkinlik
Server 3000 portunda çalışıyor
```

### Ortam değişkenleri (`.env`)

| Değişken | Zorunlu | Açıklama |
|----------|---------|----------|
| `PORT` | Hayır | Sunucu portu (varsayılan `3000`) |
| `MONGODB_URI` | Evet | MongoDB bağlantı adresi, ör. `mongodb+srv://<kullanici>:<sifre>@<cluster>.mongodb.net` |
| `MONGODB_DB` | Hayır | Veritabanı adı (varsayılan `kampus-etkinlik`) |

`.env` git'e gönderilmez (`.gitignore`); örneği `.env.example`'da.

## REST Sözleşmesi

| Method | Endpoint | Durum | Başarı | Hata |
|--------|----------|-------|--------|------|
| GET    | /health | çalışıyor | 200 | — |
| GET    | /events `?search=` & `?category=` | çalışıyor | 200 | — |
| GET    | /events/upcoming | çalışıyor | 200 · tarihe göre sıralı | — |
| GET    | /events/:id | çalışıyor | 200 | 404 |
| POST   | /events | çalışıyor | 201 | 400 |
| PATCH  | /events/:id | çalışıyor | 200 · güncel kayıt | 400, 404 |
| DELETE | /events/:id | çalışıyor | 204 · gövde yok | 404 |

- **Hata biçimi** her yerde aynı: `{ "error": { "message": "…" } }`. Şema hatalarında alan alan `details` de gelir.
- **Geçersiz ya da olmayan id** her yerde 404 (`/events/yok`, `/events/000000000000000000000000`).
- **Tarih** her yerde `GG-AA-YYYY`: `"15-10-2026"`. `"2026-10-15"` ya da `"31-02-2026"` → 400.
- Yanıtlarda MongoDB'nin `_id`'si ve `createdAt` / `updatedAt` bulunur.
- Tanımsız adres → 404 `Adres bulunamadı`; bozuk JSON → 400; beklenmeyen hata → 500. Sunucu çökmez.

### GET /events

```
/events                                 → hepsi
/events?category=Atölye                 → { category: "Atölye" }
/events?search=atölye                   → başlıkta "atölye" geçenler (büyük/küçük harf fark etmez)
/events?search=atölye&category=Atölye   → ikisi birden
```

Arama metnindeki `( * ? .` gibi işaretler kaçırılır; `?search=(` 500 değil boş liste döner.

**Response 200**

```json
[
  {
    "_id": "6b0680347ac9274dda2ce1b8",
    "title": "Robotik Atölyesi",
    "category": "Atölye",
    "date": "20-10-2026",
    "time": "10:00",
    "location": "Lab 2",
    "description": "...",
    "capacity": 120,
    "createdAt": "2026-11-25T06:29:12.512Z",
    "updatedAt": "2026-11-25T06:29:12.512Z"
  }
]
```

### GET /events/upcoming

Bugün ve sonrasındaki etkinlikler, en yakın önce (`date: { $gte: bugün }`, `sort({ date: 1, time: 1 })`). Seed'deki 2 geçmiş tarihli etkinlik bu listede yoktur.

Route `/:id`'den **önce** tanımlıdır; yoksa Express "upcoming"i bir id sanır ve 404 döner.

### GET /events/:id

**200** tek etkinlik · **404** `{ "error": { "message": "Etkinlik bulunamadı" } }`

### POST /events

```json
{
  "title": "Girişimcilik Zirvesi",
  "category": "Seminer",
  "date": "05-12-2026",
  "time": "11:00",
  "location": "C Blok Amfisi",
  "description": "Genç girişimciler ve yatırımcıları bir araya getiren yıllık zirve.",
  "capacity": 150
}
```

**201** kaydedilen etkinlik · **400** eksik/geçersiz alan:

```json
{
  "error": {
    "message": "category zorunludur; date zorunludur",
    "details": { "category": "category zorunludur", "date": "date zorunludur" }
  }
}
```

Sadece şemadaki alanlar alınır; `_id`, `createdAt` gibi alanlar gönderilse de yazılmaz.

### PATCH /events/:id

Sadece gönderilen alanlar değişir; yanıtta **güncel** kayıt döner (`returnDocument: "after"`). Şema kuralları güncellemede de çalışır (`runValidators: true`).

| Body | Sonuç | Neden |
|------|-------|-------|
| `{ "capacity": 55 }` | 200 | sadece capacity değişti |
| `{ "title": " Yeni Başlık " }` | 200 | trim → `"Yeni Başlık"` |
| `{ "date": "25-12-2026" }` | 200 | tarih güncellendi |
| `{ }` | 400 | gövde boş |
| `{ "category": "Parti" }` | 400 | enum, runValidators |
| `{ "date": "2026-12-25" }` | 400 | tarih biçimi |
| `{ "_id": "abc" }` | 400 | `_id`, `createdAt`, `updatedAt`, `__v` değiştirilemez |
| `{ "renk": "mavi" }` | 400 | şemada olmayan alan |
| `/events/yok` ya da silinmiş id | 404 | Etkinlik bulunamadı |

### DELETE /events/:id

| İstek | Sonuç |
|-------|-------|
| `DELETE /events/<_id>` | 204, gövde yok |
| Aynı istek bir daha | 404 |
| `DELETE /events/yok` | 404 |
| Sonra `GET /events` | 1 kayıt eksik |

## Veritabanı

### Bağlantı (`src/config/db.js`)

Bağlantı ayrı bir modülde; adres `process.env.MONGODB_URI`'den okunur. `src/server.js` önce veritabanına bağlanır, sonra dinlemeye başlar; bağlanamazsa hata yazıp kapanır. Seed betiği de aynı modülü kullanır.

> Windows'ta Node bazen DNS sunucusu olarak sadece `127.0.0.1`'i görür ve `mongodb+srv` adresi çözülemez (`querySrv ECONNREFUSED`). Bu durumda `db.js` genel DNS (1.1.1.1, 8.8.8.8) kullanır.

### Şema (`src/models/event-model.js`)

| Alan | Tip | Kurallar |
|------|-----|----------|
| `title` | String | required, trim, 3–80 karakter |
| `category` | String | required, trim, enum: `Seminer`, `Atölye`, `Söyleşi`, `Fuar` |
| `date` | **Date** | required; API'de `GG-AA-YYYY` (`set: parseDate`, `get: formatDate`) |
| `time` | String | required, trim, `SS:DD` (00:00–23:59) |
| `location` | String | required, trim |
| `description` | String | required, trim, en az 10 karakter |
| `capacity` | Number | required, 1–5000 arası tam sayı |
| `image` | String | isteğe bağlı, trim |

Seçenekler: `timestamps: true`, `id: false`, `toJSON: { getters: true }` (yanıtta tarih `"01-12-2026"`, `"2026-12-01T00:00:00.000Z"` değil).

**Tarih neden metin değil?** `"05-11-2026"` metin olarak `"15-10-2026"`dan küçük; Kasım, Ekim'den önce sıralanırdı. Date olunca `sort` ve `$gte` tarihi tarih olarak karşılaştırır. Çeviri `src/utils/date.js`'te: `parseDate`, `formatDate`, `todayStart`.

### Seed

`npm run seed` önce koleksiyonu boşaltır, sonra `src/data/seed-events.js`'teki 6 etkinliği ekler; kaç kez çalışırsa çalışsın **6 kayıt** olur. Etkinliklerden 2'si geçmiş tarihlidir, böylece `/events/upcoming` ile `/events` arasındaki fark görünür.

```
MongoDB bağlandı (Atlas): kampus-etkinlik
6 kayıt silindi, 6 kayıt eklendi. Toplam: 6
```

## İstek kaydı (log)

`src/middleware/request-logger.js` her isteği terminale yazar: saat, method, adres, durum kodu, süre ve JSON gövdesi. Adında `pass`, `şifre`, `sifre`, `token` veya `secret` geçen alanlar `***` olarak gizlenir; 500 karakterden uzun gövdeler kısaltılır.

```
[09:46:48] PATCH /events/6b0680347ac9274dda2ce1c0 200 145ms {"capacity":55}
[09:46:48] DELETE /events/6b0680347ac9274dda2ce1c0 204 116ms
```

## Test (Postman / Newman)

Backend açıkken (`npm run seed`, sonra `npm run dev`):

```bash
newman run https://webdersi.vercel.app/test.json   # dersin testleri: 18 istek, 45 test
newman run requests/kampus-api.json                # bu projenin koleksiyonu: 16 istek, 33 test
```

| Dosya | İçerik |
|-------|--------|
| `requests/kampus-api.json` | Kendi koleksiyonumuz (Postman v2.1). 02 ilk kaydın `_id`'sini, 06 yeni kaydın `_id`'sini kaydeder; PATCH ve DELETE yeni kayıtla çalışır, seed verisi bozulmaz. |
| `requests/run-results.json` | Dersin koleksiyonunun Newman sonucu: **18 istek, 45 test, 0 hata**. |

Newman yüklü değilse: `npm i -g newman` (hangi klasörde çalıştırıldığı fark etmez).

## Proje Yapısı

```
backend/
├── src/
│   ├── app.js                       # Express uygulaması: middleware, route'lar, hata yakalayıcı
│   ├── server.js                    # Giriş noktası: önce MongoDB, sonra dinleme
│   ├── seed.js                      # npm run seed: koleksiyonu boşaltıp 6 kayıt ekler
│   ├── config/
│   │   └── db.js                    # MongoDB bağlantısı (MONGODB_URI .env'den)
│   ├── controllers/
│   │   ├── event-controller.js      # getEvents, getUpcomingEvents, getEventById,
│   │   │                            # createEvent, updateEvent, deleteEvent
│   │   └── health-controller.js     # /health
│   ├── data/
│   │   └── seed-events.js           # Seed verisi (6 etkinlik, 2'si geçmiş tarihli)
│   ├── middleware/
│   │   └── request-logger.js        # Her isteği terminale yazar (şifreler gizli)
│   ├── models/
│   │   └── event-model.js           # Etkinlik şeması
│   ├── routes/
│   │   ├── event-routes.js          # /events rotaları (/upcoming, /:id'den önce)
│   │   └── health-routes.js         # /health rotası
│   └── utils/
│       └── date.js                  # parseDate, formatDate, todayStart
├── requests/
│   ├── kampus-api.json              # Postman koleksiyonu (16 istek, testli)
│   └── run-results.json             # Newman sonucu (18 istek, 45 test, 0 hata)
├── .env.example                     # PORT, MONGODB_URI, MONGODB_DB
├── .gitignore                       # node_modules, .env
├── package.json                     # "type": "module"; npm run dev / start / seed
└── README.md
```
