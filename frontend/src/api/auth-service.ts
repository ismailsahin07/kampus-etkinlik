// /auth istekleri: kayıt, giriş ve "ben kimim?".
import client from "./client";
import type { LoginResponse, User } from "../types/user";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** POST /auth/register — 201 kullanıcı; aynı e-posta 409. */
export async function register(input: RegisterInput): Promise<User> {
  const { data } = await client.post<User>("/auth/register", input);
  return data;
}

/** POST /auth/login — 200 { token, user }; yanlış bilgi 401. */
export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await client.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

/** GET /auth/me — token'ın sahibi; token yok ya da geçersizse 401. */
export async function getCurrentUser(): Promise<User> {
  const { data } = await client.get<User>("/auth/me");
  return data;
}
