// Ortak Axios istemcisi: bütün istekler buradan geçer.
// API adresi ve token tek yerde ayarlanır; servisler ve sayfalar bunu bilmez.
import axios from "axios";

// localStorage'daki token'ın anahtarı (AuthProvider yazar, interceptor okur).
export const TOKEN_KEY = "token";

// Adres sadece .env'den gelir (VITE_API_BASE_URL); kodda sabit adres ya da yedek yok.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Request interceptor: her istek gönderilmeden hemen önce çalışır (backend'deki
// middleware'in karşılığı). Token varsa "Authorization: Bearer <token>" eklenir;
// böylece hiçbir serviste token elle yazılmaz.
client.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// localStorage gizli pencerede ya da engellenmişse hata atabilir.
export function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Kaydedilemedi: oturum sadece bu sekmede, yenileyene kadar yaşar.
  }
}

/** Hatanın HTTP durum kodu; sunucuya hiç ulaşılamadıysa undefined. */
export function errorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

/** Yakalanan hatayı kullanıcıya gösterilecek tek cümleye çevirir. */
export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Beklenmeyen bir hata oluştu.";
  // response yoksa istek sunucuya hiç ulaşmadı: backend kapalı, ağ yok ya da CORS.
  if (!error.response) return "Sunucuya ulaşılamadı.";

  switch (error.response.status) {
    case 401:
      return "Giriş yapmalısınız.";
    case 403:
      return "Bu etkinlik size ait değil.";
    case 404:
      return "Kayıt bulunamadı.";
    default: {
      // Diğerlerinde backend'in mesajı: { "error": { "message": "…" } }
      const message = (error.response.data as { error?: { message?: unknown } } | undefined)
        ?.error?.message;
      return typeof message === "string" && message ? message : "Beklenmeyen bir hata oluştu.";
    }
  }
}

export default client;
