// Giriş yapan kullanıcı: backend'in döndürdüğüyle aynı (parola ya da hash yok).
export interface User {
  _id: string;
  name: string;
  email: string;
}

// POST /auth/login yanıtı
export interface LoginResponse {
  token: string;
  user: User;
}
