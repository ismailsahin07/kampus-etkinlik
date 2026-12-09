# Kampüs Etkinlik API – Backend

Express.js + MongoDB (Mongoose) ile yazılmış REST API. Sprint 9 ile **tam CRUD**: etkinlikler listelenir, aranır, filtrelenir, eklenir, güncellenir (PATCH) ve silinir (DELETE); yaklaşan etkinlikler ayrı listelenir. Kayıtlar MongoDB'de tutulduğu için sunucu yeniden başlasa da kalır.

Sprint 11 ile **frontend bağlandı**: `frontend/` artık bu API'yi Axios ile kullanıyor. Backend'deki tek değişiklik CORS: tarayıcıdan yalnızca `CORS_ORIGIN` adresi (frontend) istek atabilir.

Sprint 10 ile **kayıt, giriş ve JWT**: kullanıcılar kayıt olur (parola bcrypt hash'i olarak saklanır), giriş yapıp token alır. Etkinlik eklemek, güncellemek ve silmek token ister; her etkinliğin bir **sahibi** (`owner`) vardır ve sadece sahibi değiştirip silebilir. Listeleme ve okuma herkese açık kalır.

## Kurulum

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI ve JWT_SECRET'ı kendi değerlerinle değiştir
npm run seed           # seed kullanıcısı + ona ait 6 örnek etkinlik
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
| `JWT_SECRET` | Evet | Token'ları imzalayan uzun, rastgele değer |
| `JWT_EXPIRES_IN` | Evet | Token ömrü, ör. `1h` |
| `CORS_ORIGIN` | Evet | Tarayıcıdan istek atabilecek tek adres (frontend), ör. `http://localhost:5173` — sonunda `/` yok |

`JWT_SECRET` üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

- `.env` git'e gönderilmez (`.gitignore`) ve git geçmişinde de yoktur (`git log --all -- .env` boş); örneği `.env.example`'da.
- Kodda **yedek secret yok**: `JWT_SECRET`, `JWT_EXPIRES_IN` ya da `CORS_ORIGIN` eksikse `server.js` veritabanına bile bağlanmadan durur:

```
.env'de eksik: JWT_SECRET (örnek için .env.example)
```

### CORS

Tarayıcı, bir sitenin başka bir adresteki API'ye istek atmasını varsayılan olarak engeller. `src/app.js`:

```js
app.use(cors({ origin: process.env.CORS_ORIGIN }));
```

- Yanıtlara `Access-Control-Allow-Origin: http://localhost:5173` eklenir; tarayıcı yanıtı sadece bu adresten açılan sayfaya gösterir. Başka bir adresten (ör. `http://localhost:5174`) gelen istek konsolda *"blocked by CORS policy"* ile engellenir.
- Adres harfi harfine eşleşmeli: protokol + alan adı + port. `localhost` ile `127.0.0.1` farklı adreslerdir; sonda `/` olmaz.
- `CORS_ORIGIN` yoksa sunucu açılmaz: `cors`'a `origin` verilmezse **her siteye** izin verir (`*`); bu yüzden boş bırakılamaz.
- Token'lı istekler (`Authorization` başlığı) önce `OPTIONS` ön kontrolü (preflight) yapar; `cors` buna 204 ile cevap verir.
- Postman tarayıcı değildir, CORS'a takılmaz: "Postman'de çalışıyor, tarayıcıda çalışmıyor" çoğu zaman CORS'tur.

## REST Sözleşmesi

| Method | Endpoint | Token | Başarı | Hata |
|--------|----------|-------|--------|------|
| GET    | /health | — | 200 | — |
| POST   | /auth/register | — | 201 · kullanıcı | 400, 409 |
| POST   | /auth/login | — | 200 · `{ token, user }` | 400, 401 |
| GET    | /auth/me | **Bearer** | 200 · kullanıcı | 401 |
| GET    | /events `?search=` & `?category=` | — | 200 | — |
| GET    | /events/upcoming | — | 200 · tarihe göre sıralı | — |
| GET    | /events/:id | — | 200 | 404 |
| POST   | /events | **Bearer** | 201 | 400, 401 |
| PATCH  | /events/:id | **Bearer** · sahibi | 200 · güncel kayıt | 400, 401, 403, 404 |
| DELETE | /events/:id | **Bearer** · sahibi | 204 · gövde yok | 401, 403, 404 |

- **Hata biçimi** her yerde aynı: `{ "error": { "message": "…" } }`. Şema hatalarında alan alan `details` de gelir.
- **Geçersiz ya da olmayan id** her yerde 404 (`/events/yok`, `/events/000000000000000000000000`).
- **Tarih** her yerde `GG-AA-YYYY`: `"15-10-2026"`. `"2026-10-15"` ya da `"31-02-2026"` → 400.
- Yanıtlarda MongoDB'nin `_id`'si ve `createdAt` / `updatedAt` bulunur.
- Tanımsız adres → 404 `Adres bulunamadı`; bozuk JSON → 400; beklenmeyen hata → 500. Sunucu çökmez.
- **401** "kim olduğunu bilmiyorum" (token yok, bozuk, süresi dolmuş); **403** "kim olduğunu biliyorum ama bu etkinlik senin değil".
- Hiçbir yanıtta `passwordHash` (ya da `password`) yoktur.

## Kimlik doğrulama

### POST /auth/register

```json
{ "name": "Ayşe Yılmaz", "email": "ayse@example.com", "password": "parola123" }
```

| Durum | Ne zaman |
|-------|----------|
| **201** | `{ "_id", "name", "email", "createdAt", "updatedAt" }` — parola ve hash yanıtta yok |
| **400** | eksik alan (`Eksik alan: name, password`), parola 6 karakterden kısa, geçersiz e-posta |
| **409** | bu e-posta zaten kayıtlı (`Ayse@Example.com ` ile `ayse@example.com` aynı sayılır) |

Parola veritabanına **bcrypt hash'i** olarak yazılır (`passwordHash`, maliyet 10); düz parola hiçbir yerde saklanmaz. `toJSON` dönüşümü `passwordHash`'i her yanıttan siler.

### POST /auth/login

```json
{ "email": "ayse@example.com", "password": "parola123" }
```

**200**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…",
  "user": { "_id": "6b0fcb08…", "name": "Ayşe Yılmaz", "email": "ayse@example.com", "createdAt": "…", "updatedAt": "…" }
}
```

- **401** `E-posta veya parola hatalı` — yanlış parola ve kayıtlı olmayan e-posta **aynı mesajı** alır; böylece kimin kayıtlı olduğu anlaşılmaz. Kullanıcı yoksa da sahte bir hash ile `bcrypt.compare` yapılır, yanıt süresi de bir şey ele vermez.
- **400** e-posta ya da parola gönderilmemiş.
- Token'ın içeriği (payload) `{ sub: <kullanıcı _id>, iat, exp }`; parola ya da e-posta yok. `JWT_SECRET` ile HS256 imzalanır, ömrü `JWT_EXPIRES_IN`.

### Token'ı gönderme

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…
```

`src/middleware/auth.js` korumalı rotalardan önce çalışır: `jwt.verify` ile imzayı ve süreyi kontrol eder (`decode` değil), geçerliyse `req.user = { id }` koyar. Aşağıdakilerin hepsi **401**:

| İstek | Mesaj |
|-------|-------|
| `Authorization` başlığı yok | Giriş gerekli: Authorization: Bearer <token> başlığı yok |
| `Bearer ` öneki yok (`Authorization: eyJ…`) | aynı |
| Token'ın bir harfi değiştirilmiş / başka secret'la imzalanmış / `alg: none` | Geçersiz token |
| Süresi dolmuş token | Token süresi dolmuş, yeniden giriş yapın |

### GET /auth/me

Token'ın sahibi olan kullanıcıyı döner (**200**). Token yok ya da geçersizse **401**.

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

Token ister (`Authorization: Bearer …`); yoksa **401**. **201** kaydedilen etkinlik · **400** eksik/geçersiz alan:

```json
{
  "error": {
    "message": "category zorunludur; date zorunludur",
    "details": { "category": "category zorunludur", "date": "date zorunludur" }
  }
}
```

Sadece şemadaki alanlar alınır; `_id`, `createdAt` gibi alanlar gönderilse de yazılmaz. **`owner` token'dan gelir**: body'de `"owner": "<başkasının id'si>"` yazılsa bile yok sayılır, etkinlik token'ın sahibine ait olur.

### PATCH /events/:id

Token ister; sadece etkinliğin **sahibi** güncelleyebilir. Sıra:

1. Etkinlik id ile bulunur; yoksa **404** (olmayan bir şey için "yetkin yok" denmez).
2. `owner`, token'daki kullanıcı değilse **403** `Bu etkinlik size ait değil; sadece sahibi değiştirebilir`.
3. Gövde kontrol edilir, kayıt güncellenir → **200**.

`owner` bir ObjectId, `req.user.id` bir metin; doğrudan `===` ile karşılaştırılırsa sahibi bile 403 alır. Bu yüzden `event.owner.toString() === req.user.id`.

Sadece gönderilen alanlar değişir; yanıtta **güncel** kayıt döner. Güncelleme `event.set(body)` + `event.save()` ile yapılır, böylece şema kuralları (enum, min/max, tarih biçimi) güncellemede de çalışır.

| Body | Sonuç | Neden |
|------|-------|-------|
| `{ "capacity": 55 }` | 200 | sadece capacity değişti |
| `{ "title": " Yeni Başlık " }` | 200 | trim → `"Yeni Başlık"` |
| `{ "date": "25-12-2026" }` | 200 | tarih güncellendi |
| `{ }` | 400 | gövde boş |
| `{ "category": "Parti" }` | 400 | enum, runValidators |
| `{ "date": "2026-12-25" }` | 400 | tarih biçimi |
| `{ "_id": "abc" }` | 400 | `_id`, `owner`, `createdAt`, `updatedAt`, `__v` değiştirilemez |
| `{ "renk": "mavi" }` | 400 | şemada olmayan alan |
| `/events/yok` ya da silinmiş id | 404 | Etkinlik bulunamadı |
| token yok | 401 | giriş gerekli |
| başkasının etkinliği | 403 | sadece sahibi değiştirebilir |

### DELETE /events/:id

Token ister; PATCH ile aynı sıra: bul → yoksa 404 → sahibi değilse 403 → sil.

| İstek | Sonuç |
|-------|-------|
| Token'sız | 401 |
| Başkasının token'ıyla | 403, kayıt silinmez |
| Sahibinin token'ıyla `DELETE /events/<_id>` | 204, gövde yok |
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
| `owner` | ObjectId → `User` | required; token'dan gelir, PATCH ile değiştirilemez |

Seçenekler: `timestamps: true`, `id: false`, `toJSON: { getters: true }` (yanıtta tarih `"01-12-2026"`, `"2026-12-01T00:00:00.000Z"` değil).

### Kullanıcı şeması (`src/models/user-model.js`)

| Alan | Tip | Kurallar |
|------|-----|----------|
| `name` | String | required, trim, en fazla 80 karakter |
| `email` | String | required, **unique**, lowercase, trim, e-posta biçimi |
| `passwordHash` | String | required; bcrypt hash'i, düz parola değil |

`toJSON` dönüşümü `passwordHash` ve `__v`'yi siler: `res.json(user)` nerede çağrılırsa çağrılsın hash yanıta sızmaz.

**Tarih neden metin değil?** `"05-11-2026"` metin olarak `"15-10-2026"`dan küçük; Kasım, Ekim'den önce sıralanırdı. Date olunca `sort` ve `$gte` tarihi tarih olarak karşılaştırır. Çeviri `src/utils/date.js`'te: `parseDate`, `formatDate`, `todayStart`.

### Seed

`npm run seed`:

1. Etkinlikleri **ve kullanıcıları** temizler (temizlenmezse ikinci çalıştırmada seed kullanıcısının e-postası unique hatası verir).
2. Bir **seed kullanıcısı** oluşturur (`seed@kampus-etkinlik.local`). Parolası her seferinde rastgele üretilir, ekrana yazılmaz; veritabanına sadece bcrypt hash'i gider.
3. `src/data/seed-events.js`'teki 6 etkinliği, `owner` = seed kullanıcısı olarak ekler.

Kaç kez çalışırsa çalışsın **1 kullanıcı, 6 etkinlik** olur. Etkinliklerden 2'si geçmiş tarihlidir, böylece `/events/upcoming` ile `/events` arasındaki fark görünür.

```
MongoDB bağlandı (Atlas): kampus-etkinlik
6 etkinlik ve 1 kullanıcı silindi.
Seed kullanıcısı: seed@kampus-etkinlik.local (6b0fcb24c64eb4f165e7bde0)
6 etkinlik eklendi. Toplam: 6
```

Temiz bir klonda `npm install` → `npm run seed` → `npm run dev` sırası hatasız çalışır (sadece `.env` oluşturulmalı).

## İstek kaydı (log)

`src/middleware/request-logger.js` her isteği terminale yazar: saat, method, adres, durum kodu, süre ve JSON gövdesi. Adında `pass`, `şifre`, `sifre`, `token` veya `secret` geçen alanlar `***` olarak gizlenir (`"password":"***"`); 500 karakterden uzun gövdeler kısaltılır. Başlıklar (`Authorization` dahil) yazılmaz.

```
[09:46:48] PATCH /events/6b0680347ac9274dda2ce1c0 200 145ms {"capacity":55}
[09:46:48] DELETE /events/6b0680347ac9274dda2ce1c0 204 116ms
```

## Test (Postman / Newman)

Backend açıkken (`npm run seed`, sonra `npm run dev`):

```bash
newman run requests/kampus-api.json   # Sprint 10 koleksiyonu: 30 istek, 92 test
```

Koleksiyon dersteki senaryoyu adım adım çalıştırır:

1. A ve B kullanıcıları kaydolur (e-postalar her çalıştırmada `Date.now()` ile yeni; koleksiyon tekrar tekrar çalışabilir). Aynı e-posta 409, eksik alan 400, kısa parola 400.
2. İkisi de giriş yapar; login'in **Tests** sekmesi yanıttaki token'ı `pm.collectionVariables.set("token_a", …)` ile kaydeder. Korumalı isteklerin **Authorization** sekmesi *Bearer Token* = `{{token_a}}` / `{{token_b}}`; token elle kopyalanmaz.
3. Yanlış parola ve kayıtsız e-posta 401 ve **aynı mesaj**; `/auth/me` token'sız, `Bearer`'sız ve bir harfi değiştirilmiş token'la 401.
4. Sprint 9 GET'leri token'sız çalışır.
5. Token'sız POST 401; A, body'de `owner: <B'nin id'si>` ile etkinlik oluşturur → owner yine **A**.
6. B, A'nın etkinliğini PATCH ve DELETE → **403**; A PATCH → **200**, DELETE → **204**, tekrar DELETE → 404.

Koleksiyon düzeyindeki test her yanıtta `passwordHash` olmadığını da kontrol eder.

| Dosya | İçerik |
|-------|--------|
| `requests/kampus-api.json` | Sprint 10 koleksiyonu (Postman v2.1). Postman'de *Import* → bu dosya → *Run collection*. |
| `requests/run-results-sprint10.json` | Newman sonucu: **30 istek, 92 test, 0 hata** (token'lar dosyada gizlendi). |
| `requests/run-results.json` | Sprint 9'da dersin koleksiyonunun sonucu: 18 istek, 45 test, 0 hata. |

Newman yüklü değilse: `npm i -g newman` (hangi klasörde çalıştırıldığı fark etmez).

## Proje Yapısı

```
backend/
├── src/
│   ├── app.js                       # Express uygulaması: CORS, middleware, route'lar, hata yakalayıcı
│   ├── server.js                    # Giriş noktası: JWT_SECRET yoksa durur; önce MongoDB, sonra dinleme
│   ├── seed.js                      # npm run seed: seed kullanıcısı + ona ait 6 etkinlik
│   ├── config/
│   │   └── db.js                    # MongoDB bağlantısı (MONGODB_URI .env'den)
│   ├── controllers/
│   │   ├── auth-controller.js       # register, login, me (bcrypt + JWT)
│   │   ├── event-controller.js      # getEvents, getUpcomingEvents, getEventById,
│   │   │                            # createEvent, updateEvent, deleteEvent (sahiplik: 403)
│   │   └── health-controller.js     # /health
│   ├── data/
│   │   └── seed-events.js           # Seed verisi (6 etkinlik, 2'si geçmiş tarihli)
│   ├── middleware/
│   │   ├── auth.js                  # Bearer token'ı doğrular → req.user.id; değilse 401
│   │   └── request-logger.js        # Her isteği terminale yazar (şifreler gizli)
│   ├── models/
│   │   ├── event-model.js           # Etkinlik şeması (+ owner → User)
│   │   └── user-model.js            # Kullanıcı şeması (passwordHash yanıtta yok)
│   ├── routes/
│   │   ├── auth-routes.js           # /auth/register, /auth/login, /auth/me
│   │   ├── event-routes.js          # /events rotaları; POST/PATCH/DELETE auth ister
│   │   └── health-routes.js         # /health rotası
│   └── utils/
│       └── date.js                  # parseDate, formatDate, todayStart
├── requests/
│   ├── kampus-api.json              # Sprint 10 Postman koleksiyonu (30 istek, testli)
│   ├── run-results-sprint10.json    # Newman sonucu (30 istek, 92 test, 0 hata)
│   └── run-results.json             # Sprint 9 Newman sonucu (18 istek, 45 test, 0 hata)
├── .env.example                     # PORT, MONGODB_URI, MONGODB_DB, JWT_SECRET, JWT_EXPIRES_IN, CORS_ORIGIN
├── .gitignore                       # node_modules, .env
├── package.json                     # "type": "module"; npm run dev / start / seed
└── README.md
```
