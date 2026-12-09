Canlı site: https://ismailharunsahin-frontend.vercel.app/ (Sprint 6 sürümü; API'ye bağlı sürüm Sprint 12'de yayınlanacak)

# Kampüs Etkinlikleri — Sprint 11 (Frontend ile Backend'i Bağlama)

Sahte veri kalktı: arayüz artık kendi API'mizle (`backend/`) konuşuyor. Görünüm Sprint 6'daki gibi korundu; değişen, verinin nereden geldiği.

- **Etkinlikler API'den:** liste `GET /events`, detay `GET /events/:id`, ana sayfa `GET /events/upcoming`. `src/data` klasörü silindi.
- **Arama ve kategori API'ye parametre olarak gider:** `GET /events?search=atölye&category=Atölye`. Süzmeyi backend yapar.
- **Kayıt ve giriş gerçek:** `POST /auth/register`, `POST /auth/login`. Token `localStorage`'da durur, sayfa yenilense de oturum korunur (`GET /auth/me`).
- **Ekle / düzenle / sil** token ile gider. Düzenle ve Sil düğmeleri yalnızca etkinliğin sahibine görünür.
- **Üç durum:** veri beklenirken "Yükleniyor…", hata olursa mesaj (`role="alert"`), liste boşsa "Henüz etkinlik yok.". Hiçbir durumda boş beyaz sayfa kalmaz.
- Bütün istekler **Axios** ile, **tek ortak istemciden** (`src/api/client.ts`) geçer. `fetch` yok; API adresi kodda yazmaz, yalnızca `.env`'den gelir.

## Çalıştırma

İki terminal gerekir: biri backend, biri frontend. Biri kapalıysa hiçbir şey çalışmaz.

```bash
# 1. terminal — backend (ayrıntılar backend/README.md)
cd backend
npm install
npm run seed
npm run dev          # http://localhost:3000

# 2. terminal — frontend
cd frontend
npm install
cp .env.example .env # VITE_API_BASE_URL=http://localhost:3000
npm run dev          # http://localhost:5173
```

```bash
npm run build    # hatasız bitmeli
npm run lint     # hatasız bitmeli
```

### Ortam değişkenleri

| Dosya | Değişken | Değer (yerelde) |
| --- | --- | --- |
| `frontend/.env` | `VITE_API_BASE_URL` | `http://localhost:3000` |
| `backend/.env` | `CORS_ORIGIN` | `http://localhost:5173` |

- Vite yalnızca adı `VITE_` ile başlayan değişkenleri tarayıcıya verir; kodda `import.meta.env.VITE_API_BASE_URL` ile okunur. `.env` değişince Vite yeniden başlatılmalı.
- Kodda sabit adres ya da "env yoksa şunu kullan" yedeği **yok**. Adres yalnızca `.env`'den gelir; Sprint 12'de internetteki adresle tek satır değişecek.
- `.env` dosyaları repoya girmez (`.gitignore`); örnekleri `.env.example`'da.
- Backend yalnızca `CORS_ORIGIN` adresine izin verir. Sayfa başka bir adresten açılırsa (ör. `localhost:5174` ya da `127.0.0.1:5173`) tarayıcı konsolunda *"blocked by CORS policy"* görünür ve sayfada "Sunucuya ulaşılamadı." yazar. Çözüm backend'deki `CORS_ORIGIN`'dedir.

## Route'lar (10 adet)

| # | Adres | Sayfa | Giriş ister mi? |
| --- | --- | --- | --- |
| 1 | `/` | Ana Sayfa (yaklaşan ilk 2 etkinlik, `/events/upcoming`) | — |
| 2 | `/events` | Tüm Etkinlikler (arama + kategori) | — |
| 3 | `/events/:id` | Etkinlik Detayı (`GET /events/:id`) | — |
| 4 | `/admin` | Etkinlik Yönetimi (Düzenle/Sil sadece sahibine) | ✔ |
| 5 | `/admin/new` | Etkinlik Ekle | ✔ |
| 6 | `/admin/edit/:id` | Etkinlik Güncelle (sahibi değilse mesaj) | ✔ |
| 7 | `/login` | Giriş Yap | — |
| 8 | `/register` | Kayıt Ol | — |
| 9 | `/forgot-password` | Şifremi Unuttum (sadece arayüz; backend'de karşılığı yok) | — |
| 10 | `*` | 404 Sayfa Bulunamadı | — |

`:id` etkinliğin MongoDB `_id`'si (Sprint 6'da başlıktan üretilen slug'dı). Olmayan bir id açılırsa backend 404 döner ve "Etkinlik Bulunamadı" kutusu görünür.

Giriş isteyen üç sayfa `ProtectedRoute` ile sarılıdır: token kontrolü sürerken "Yükleniyor…", kullanıcı yoksa giriş sayfasına yönlendirir (girişten sonra açılmak istenen sayfaya döner), varsa sayfayı gösterir.

## API katmanı (`src/api/`)

| Dosya | İçerik |
| --- | --- |
| `client.ts` | `axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })`. **Request interceptor** her istekten önce `localStorage`'daki token'ı `Authorization: Bearer <token>` olarak ekler; hiçbir serviste token elle yazılmaz. `getErrorMessage(err)` hatayı tek cümleye çevirir. |
| `event-service.ts` | `getEvents({ search, category })`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent` — hepsi ortak istemciyi kullanır, yanıtın `data`'sını döndürür. |
| `auth-service.ts` | `register`, `login`, `getCurrentUser` (`GET /auth/me`). |

Bileşenler Axios'u doğrudan çağırmaz; bu fonksiyonları çağırır.

### Hata mesajları

| Durum | Mesaj |
| --- | --- |
| Yanıt hiç yok (backend kapalı, CORS) | Sunucuya ulaşılamadı. |
| 401 | Giriş yapmalısınız. (girişte: "E-posta ya da şifre hatalı.") |
| 403 | Bu etkinlik size ait değil. |
| 404 | Kayıt bulunamadı. (detayda "Etkinlik Bulunamadı" kutusu) |
| 409 (kayıtta) | Bu e-posta zaten kayıtlı. |
| Diğerleri | Backend'in `error.message` metni (ör. 400 doğrulama hatası) |

## Context

| Context | Değerler | Not |
| --- | --- | --- |
| `EventsContext` | `events`, `loading`, `error`, `addEvent`, `updateEvent`, `deleteEvent` | Başlangıç değeri boş dizi; açılışta `useEffect(..., [])` ile `GET /events`. Ekle/güncelle/sil **önce API'ye** gider, sonra backend'in döndürdüğü kayıtla state güncellenir; liste sayfa yenilenmeden değişir. İstek başarısız olursa liste değişmez. |
| `AuthContext` | `user`, `loading`, `login`, `logout` | `login` token'ı `localStorage`'a, kullanıcıyı state'e yazar. `logout` token'ı siler, `user`'ı `null` yapar. Açılışta token varsa `GET /auth/me` sorulur; 401 dönerse token silinir. |

Sayfanın kendi isteği (detay, düzenleme, ana sayfa, filtreli liste) için `src/hooks/use-request.ts`: `{ data, loading, error, status }` döndürür, adres/arama değişince yeniden istek atar, geç gelen eski yanıtı yok sayar. Aramada her tuşta değil, yazma bitince (300 ms) istek atılır.

## Oturum ve yetki

- **Menü:** giriş yapılmamışsa *Giriş* ve *Kayıt*; yapılmışsa *Yönetim*, kullanıcının adı ve *Çıkış*. Çıkış token'ı siler, ad menüden kalkar, ana sayfaya dönülür.
- **Sayfa yenilenince** token `localStorage`'da kaldığı için `/auth/me` ile kullanıcı geri yüklenir; oturum kaybolmaz.
- **Sahiplik:** Yönetim tablosunda her satırda `event.owner === user._id` sorulur; eşitse Düzenle ve Sil görünür, değilse "Başka kullanıcının" yazar. Detaydaki "Bu etkinliği güncelle" bağlantısı da yalnızca sahibine görünür. Düzenleme adresi elle yazılırsa sayfa aynı kontrolü yapar ve form yerine mesaj gösterir.
- Gizlemek güvenlik değildir; asıl kontrol backend'dedir. Düğme bir şekilde tıklansa bile backend 403 döner ve "Bu etkinlik size ait değil." mesajı görünür, liste değişmez.

## Formlar

Alan kontrolleri `src/utils/validation.ts`'deki saf fonksiyonlarla yapılır (Sprint 6'daki gibi); geçerse istek atılır, backend'in cevabı formun üstünde gösterilir.

| Form | Alan id'leri | İstek sürerken | Hata |
| --- | --- | --- | --- |
| Etkinlik | `title`, `category`, `date`, `time`, `location`, `capacity`, `description` | Düğme kilitli, "Gönderiliyor…" — çift tıklama tek etkinlik oluşturur | Backend mesajı formun üstünde; yazılanlar silinmez |
| Giriş | `email`, `password` | "Giriş yapılıyor…" | "E-posta ya da şifre hatalı." (hangisinin yanlış olduğu söylenmez) |
| Kayıt | `name`, `email`, `password`, `password2` | "Kayıt yapılıyor…" | "Bu e-posta zaten kayıtlı." Başarılıysa aynı bilgilerle giriş yapılır → Yönetim |

**Tarih:** API `GG-AA-YYYY` (`"15-10-2026"`) verir ve bekler; `<input type="date">` ise `YYYY-AA-GG` ister. `utils/format-date.ts`'deki `apiDateToInput` formu doldururken, `inputDateToApi` API'ye gönderirken kullanılır. Kontenjan sayıya çevrilir; gövdeye `owner` konmaz (backend token'dan belirler).

## Klasör yapısı

```
frontend/
  .env                  VITE_API_BASE_URL (repoya girmez)
  .env.example          örnek
  vercel.json           SPA yönlendirmesi
  public/               afis.svg  favicon.svg
  src/
    main.tsx            BrowserRouter + AuthProvider + EventsProvider
    App.tsx             10 route; yönetim/ekle/düzenle ProtectedRoute ile
    App.css  index.css
    vite-env.d.ts       import.meta.env tipi
    api/                client.ts (Axios + interceptor + hata mesajı)
                        event-service.ts  auth-service.ts
    hooks/              use-request.ts (yükleniyor / hata / veri)
    pages/              HomePage  EventsPage  EventDetailPage
                        AdminPage  AddEventPage  EditEventPage
                        LoginPage  RegisterPage  ForgotPasswordPage  NotFoundPage
    components/
      layout/           PageLayout  Header  Navigation  Footer
      events/           EventCard  EventList  EventFilter  EventDetail
      forms/            EventForm  Field
      auth/             ProtectedRoute
      common/           Status (Loading, ErrorMessage)
    context/            events-context.ts  EventsProvider.tsx
                        auth-context.ts  AuthProvider.tsx
    types/              campus-event.ts (_id, owner, kategoriler)  user.ts (_id, name, email)
    utils/              format-date.ts (API ↔ tarih kutusu)  validation.ts
```

## Bileşenler

| Bileşen | Props | Görevi |
| --- | --- | --- |
| `PageLayout` | `title`, `text?`, `children` | Her sayfanın iskeleti: Header → Navigation → main → Footer; sekme adını da ayarlar. |
| `Header` | `title`, `text?` | Sayfa başlığı; alt yazı sadece varsa görünür. |
| `Navigation` | — | Menü; oturumu `AuthContext`'ten okur (Giriş/Kayıt ya da Yönetim/ad/Çıkış). |
| `Footer` | — | Alt bilgi. |
| `ProtectedRoute` | `children` | Giriş yoksa `/login`'e yönlendirir; token kontrolü bitene kadar bekler. |
| `Loading`, `ErrorMessage` | `text?` / `message` | "Yükleniyor…" (`role="status"`) ve hata kutusu (`role="alert"`). |
| `EventList` | `events`, `emptyText?` | Dizi boşsa mesaj, değilse her etkinlik için bir `EventCard`. |
| `EventCard` | `event` | Tek etkinlik kartı; "Detayları Gör" → `/events/:id`. |
| `EventFilter` | `searchText`, `category`, `categories`, `onSearchChange`, `onCategoryChange` | Arama kutusu ve kategori seçimi. |
| `EventDetail` | `event`, `canEdit` | Afiş, künye, açıklama; "Bu etkinliği güncelle" sadece `canEdit` ise. |
| `EventForm` | `initial?`, `submitLabel`, `onSubmit` (async) | Ekle ve Güncelle'nin ortak, doğrulamalı formu; gönderirken kilitlenir, hatayı üstünde gösterir. |
| `Field` | `id`, `label`, `error?`, `children` | Etiket + alan + hata mesajı; bütün formlar kullanır. |
