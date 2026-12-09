// Oturum bilgisi: kim giriş yaptı? EventsContext etkinlikleri nasıl paylaşıyorsa,
// AuthContext de kullanıcıyı öyle paylaşır.
import { createContext, useContext } from "react";
import type { User } from "../types/user";

export interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // açılışta token /auth/me ile kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<User>; // hatalıysa hata fırlatır (401)
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth, AuthProvider içinde kullanılmalı.");
  return value;
}
