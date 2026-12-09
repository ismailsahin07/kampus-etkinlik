import { useEffect, useState, type ReactNode } from "react";
import type { User } from "../types/user";
import * as authService from "../api/auth-service";
import { errorStatus, readToken, saveToken } from "../api/client";
import { AuthContext } from "./auth-context";

// Token localStorage'da durur: sayfa yenilenince React state'i sıfırlanır ama token kalır.
// Açılışta token varsa GET /auth/me ile kullanıcı geri yüklenir.
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me yanıtı gelene kadar "kontrol ediliyor": korumalı sayfa
  // bu sırada karar vermez, giriş yapmış kullanıcıyı giriş sayfasına atmaz.
  const [loading, setLoading] = useState(() => readToken() !== null);

  useEffect(() => {
    if (!readToken()) return; // token yok → yapacak bir şey yok
    let active = true;
    authService
      .getCurrentUser()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz → sil. Sunucuya ulaşılamadıysa token
        // silinmez; backend açılınca yenileyen kullanıcı yine giriş yapmış olur.
        if (errorStatus(err) === 401) saveToken(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string) {
    const { token, user: loggedIn } = await authService.login(email, password);
    saveToken(token); // interceptor sonraki her isteğe ekler
    setUser(loggedIn);
    return loggedIn;
  }

  function logout() {
    saveToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
