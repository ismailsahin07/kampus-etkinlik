# Kampüs Etkinlik Sistemi

Bu proje, Web Tabanlı Programlama dersi kapsamında geliştirilen çok adımlı bir kampüs etkinlikleri yönetim platformudur. Kampüsteki seminer, atölye, söyleşi ve fuar gibi etkinliklerin listelenmesini, filtrelenmesini, detaylarının incelenmesini, yeni etkinlik eklenmesini ve mevcut etkinliklerin güncellenmesini sağlar.

**Öğrenci Bilgileri:**
- **Öğrenci No:** 2211012053
- **Öğrenci Adı:** İsmail Harun Şahin

**Canlı site (React sürümü):** https://ismailharunsahin-frontend.vercel.app/

> Sprint 4 ve sonrası `frontend/` klasöründe (React + TypeScript + Vite), Sprint 7 ve sonrası `backend/` klasöründe (Express + MongoDB). Sprint 11'den beri frontend veriyi backend'den alıyor: kayıt, giriş, etkinlik ekleme/düzenleme/silme arayüzden yapılır. Ayrıntılar: [frontend/README.md](frontend/README.md), [backend/README.md](backend/README.md).
>
> Yerelde çalıştırmak için iki terminal: `backend`'de `npm run dev` (port 3000), `frontend`'de `npm run dev` (port 5173). İkisinde de `.env.example`'dan `.env` oluşturulmalı.
>
> Canlı site henüz Sprint 6 sürümü (veriler tarayıcıda); API'ye bağlı sürüm Sprint 12'de yayınlanacak.

---

## 📁 Proje Yapısı

```
kampus-etkinlik/
├── .gitignore
├── README.md
├── backend/                  # Sprint 7–10: Express REST API + MongoDB, tam CRUD, kayıt/giriş/JWT
│   ├── README.md             # Kurulum, şema, REST ve auth sözleşmesi
│   ├── package.json          # "type": "module"; npm run dev / start / seed
│   ├── .env.example          # PORT, MONGODB_URI, MONGODB_DB, JWT_SECRET, JWT_EXPIRES_IN, CORS_ORIGIN
│   ├── src/
│   │   ├── app.js            # Express uygulaması: CORS (CORS_ORIGIN), middleware, route'lar, hata yakalayıcı
│   │   ├── server.js         # JWT_SECRET yoksa durur; önce MongoDB'ye bağlanır, sonra dinler
│   │   ├── seed.js           # npm run seed: seed kullanıcısı + ona ait 6 etkinlik
│   │   ├── config/db.js      # MongoDB bağlantı modülü
│   │   ├── models/event-model.js        # Etkinlik şeması (tarih Date, API'de GG-AA-YYYY; owner → User)
│   │   ├── models/user-model.js         # Kullanıcı şeması (bcrypt passwordHash, yanıtta yok)
│   │   ├── controllers/auth-controller.js   # register, login (JWT), me
│   │   ├── controllers/event-controller.js  # Liste, arama, upcoming, tek, POST, PATCH, DELETE (sahiplik)
│   │   ├── routes/auth-routes.js        # /auth/register, /auth/login, /auth/me
│   │   ├── routes/event-routes.js       # /events rotaları; POST/PATCH/DELETE token ister
│   │   ├── middleware/auth.js           # Bearer token doğrulama → req.user.id, değilse 401
│   │   ├── middleware/request-logger.js # Her isteği terminale yazar
│   │   ├── utils/date.js     # parseDate, formatDate, todayStart
│   │   └── data/seed-events.js          # Seed verisi (6 etkinlik)
│   └── requests/
│       ├── kampus-api.json   # Sprint 10 Postman koleksiyonu (30 istek, testli)
│       ├── run-results-sprint10.json  # Newman sonucu: 30 istek, 92 test, 0 hata
│       └── run-results.json  # Sprint 9 Newman sonucu: 18 istek, 45 test, 0 hata
├── frontend/                 # Sprint 4–11: React + TypeScript + Vite; Sprint 11'den beri veriler API'den (Axios)
│   ├── README.md             # Frontend'in ayrıntılı açıklaması (API katmanı, oturum, sahiplik)
│   ├── .env.example          # VITE_API_BASE_URL (.env repoya girmez)
│   ├── vercel.json           # SPA yönlendirmesi (/admin gibi adresler yenilenince 404 vermez)
│   ├── index.html
│   ├── package.json
│   ├── public/
│   │   ├── afis.svg
│   │   └── favicon.svg
│   └── src/
│       ├── main.tsx          # BrowserRouter + AuthProvider + EventsProvider
│       ├── App.tsx           # 10 route; yönetim/ekle/düzenle ProtectedRoute ile
│       ├── App.css           # Ortak stil dosyası
│       ├── index.css
│       ├── vite-env.d.ts     # import.meta.env tipi
│       ├── api/
│       │   ├── client.ts           # Ortak Axios istemcisi: baseURL .env'den, Bearer token interceptor'ı, hata mesajları
│       │   ├── event-service.ts    # getEvents (search/category), getUpcomingEvents, getEventById, create/update/delete
│       │   └── auth-service.ts     # register, login, getCurrentUser (/auth/me)
│       ├── hooks/
│       │   └── use-request.ts      # Sayfanın kendi isteği: yükleniyor / hata / veri
│       ├── pages/            # Her route için bir sayfa bileşeni
│       │   ├── HomePage.tsx            # /                  Yaklaşan 2 etkinlik (/events/upcoming)
│       │   ├── EventsPage.tsx          # /events            Arama & kategori (API parametresi)
│       │   ├── EventDetailPage.tsx     # /events/:id        Etkinlik detayı (GET /events/:id)
│       │   ├── AdminPage.tsx           # /admin             Yönetim tablosu (Düzenle / Sil sadece sahibine)
│       │   ├── AddEventPage.tsx        # /admin/new         Etkinlik ekleme
│       │   ├── EditEventPage.tsx       # /admin/edit/:id    Etkinlik güncelleme (sahibi değilse mesaj)
│       │   ├── LoginPage.tsx           # /login             Giriş
│       │   ├── RegisterPage.tsx        # /register          Kayıt
│       │   ├── ForgotPasswordPage.tsx  # /forgot-password   Şifremi unuttum (sadece arayüz)
│       │   └── NotFoundPage.tsx        # *                  404
│       ├── components/
│       │   ├── layout/       # PageLayout, Header, Navigation (oturuma göre menü), Footer
│       │   ├── events/       # EventCard, EventList, EventFilter, EventDetail
│       │   ├── forms/        # EventForm (doğrulamalı, gönderirken kilitli), Field
│       │   ├── auth/         # ProtectedRoute (giriş yoksa /login)
│       │   └── common/       # Status: Loading ("Yükleniyor…"), ErrorMessage
│       ├── context/
│       │   ├── events-context.ts   # EventsContext + useEvents()
│       │   ├── EventsProvider.tsx  # Liste API'den; ekle / güncelle / sil önce API, sonra state
│       │   ├── auth-context.ts     # AuthContext + useAuth()
│       │   └── AuthProvider.tsx    # Giriş / çıkış, token localStorage'da, açılışta /auth/me
│       ├── types/
│       │   ├── campus-event.ts     # _id, owner; kategoriler
│       │   └── user.ts             # _id, name, email
│       └── utils/
│           ├── format-date.ts      # GG-AA-YYYY ↔ YYYY-AA-GG dönüştürücüler
│           └── validation.ts       # Form doğrulama kuralları
├── sprint1/                  # Temel HTML5 iskeleti ve semantik sayfalar
│   ├── index.html
│   ├── etkinlikler.html
│   ├── etkinlik-detay.html
│   ├── etkinlik-ekle.html
│   └── etkinlik-guncelle.html
├── sprint2/                  # CSS ve Duyarlı Tasarım (Responsive Design)
│   ├── 2211012053.css        # Ortak CSS dosyası (CSS Değişkenleri & Grid)
│   ├── index.html
│   ├── etkinlikler.html
│   ├── etkinlik-detay.html
│   ├── etkinlik-ekle.html
│   └── etkinlik-guncelle.html
└── sprint3/                  # JavaScript, DOM ve ES Modülleri Entegrasyonu
    ├── 2211012053.css
    ├── index.html            # Dinamik en yakın 2 etkinlik kartı
    ├── etkinlikler.html      # Canlı arama & kategori filtreleme
    ├── etkinlik-detay.html   # Dinamik etkinlik detayı
    ├── etkinlik-ekle.html    # Doğrulamalı etkinlik ekleme formu
    ├── etkinlik-guncelle.html# ID ile otomatik doldurulan güncelleme formu
    └── js/
        ├── data.js           # Etkinlik veri modeli
        ├── event-list.js     # Kart oluşturma, filtreleme ve sıralama modülü
        ├── event-detail.js   # URLSearchParams ile detay görüntüleme modülü
        └── event-form.js     # Form yakalama, doğrulama ve güncelleme modülü
```

---

## 🚀 Sprint Detayları

### Sprint 1: Semantik HTML
- Semantik HTML5 etiketleri (`header`, `nav`, `main`, `article`, `figure`, `dl`, `table`, `footer`) kullanılarak 5 temel sayfa oluşturuldu.
- Sayfalar arası erişilebilir gezinti ve form alanları tanımlandı.

### Sprint 2: CSS & Responsive Tasarım
- Tek ve merkezi stil dosyası: `2211012053.css`.
- `:root` seviyesinde öğrenci numarasına göre türetilen CSS değişkenleri (`--renk-ana`, `--renk-zemin`, `--kose`, `--font`).
- Masaüstü ve mobil ekranlar için CSS Grid (`auto-fit`, `minmax`) ve esnek kutu (`flexbox`) yapıları.
- Form etkileşimleri ve hatalı alanlar için özel doğrulama stilleri.

### Sprint 3: JavaScript, DOM & Modüler Yapı
- **`data.js`**: 7 zorunlu alan içeren (`id`, `title`, `category`, `date`, `time`, `location`, `description`, `capacity`) etkinlik veri tabanı.
- **`event-list.js`**:
  - `index.html`: `data-limit="2"` özelliği ile en yakın tarihli 2 etkinliği anasayfada listeleme.
  - `etkinlikler.html`: `new Set` ile tekil kategorilerden oluşan dinamik seçim listesi, `input` ve `change` olayları ile canlı arama ve kategori filtreleme, eşleşen etkinlik sayacını gösterme ve sonuç bulunamadığında uyarı mesajı görüntüleme.
- **`event-detail.js`**:
  - `URLSearchParams` ile adres çubuğundaki `?id=...` parametresini okuma ve ilgili etkinliğin detaylarını DOM'a basma.
  - Geçersiz/bulunamayan ID durumunda hata kutusu ve listeye dönüş bağlantısı sağlama.
  - Etkinlik güncelleme sayfasına yönlendiren tek giriş kapısı: *"Bu etkinliği güncelle"*.
- **`event-form.js`**:
  - `novalidate` ile tarayıcının varsayılan uyarılarını devre dışı bırakma.
  - `FormData` ile form verilerini nesne formatına dönüştürme ve `e.preventDefault()` ile sayfa yenilenmesini engelleme.
  - İstemci taraflı doğrulama, hatalı alanları `aria-invalid="true"` ile kırmızı çerçeveleme ve her alanın altına özel hata metni ekleme.
  - Hata yoksa nesneyi JSON formatında yeşil başarı kutusu içinde gösterme.
  - `data-mode="guncelle"` modunda URL'deki ID ile formu otomatik doldurma, ID'yi koruma ve "güncellendi" durum mesajı verme.

---

## 💻 Nasıl Çalıştırılır?

Projedeki JavaScript dosyaları **ES Modülü (`import` / `export`)** kullandığından dolayı tarayıcıların güvenlik politikaları (CORS) gereği sayfaların bir yerel web sunucusu üzerinden açılması gerekmektedir:

1. VS Code kullanıyorsanız:
   - Proje klasörünü açın.
   - Herhangi bir `.html` dosyasına sağ tıklayıp **"Open with Live Server"** seçeneğini kullanın.
2. Node.js `http-server` veya `serve` ile:
   ```bash
   npx serve .
   ```
3. Python ile:
   ```bash
   python -m http.server 8000
   ```

