// /auth iş mantığı: kayıt, giriş ve "ben kimim?".
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user-model.js";

// bcrypt maliyeti: büyüdükçe hash yavaşlar, parola tahmini zorlaşır.
const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;

// Hata biçimi her yerde aynı: { "error": { "message": "…" } }
function sendError(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// Boş ya da metin olmayan alan eksik sayılır ({ "email": { "$gt": "" } } gibi işleçler de).
const isFilled = (value) => typeof value === "string" && value.trim() !== "";

// POST /auth/register - 201 kullanıcı; eksik alan 400, kısa parola 400, aynı e-posta 409
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    const missing = Object.entries({ name, email, password })
      .filter(([, value]) => !isFilled(value))
      .map(([field]) => field);
    if (missing.length > 0) return sendError(res, 400, `Eksik alan: ${missing.join(", ")}`);

    if (password.length < MIN_PASSWORD_LENGTH) {
      return sendError(res, 400, `password en az ${MIN_PASSWORD_LENGTH} karakter olmalı`);
    }

    // Şemadaki gibi küçük harf + trim: "Ayse@X.com " ile "ayse@x.com" aynı kişi.
    if (await User.exists({ email: email.trim().toLowerCase() })) {
      return sendError(res, 409, "Bu e-posta ile kayıtlı bir kullanıcı zaten var");
    }

    // hash Promise döndürür: await olmazsa veritabanına hash değil Promise yazılır.
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    // Aynı anda iki kayıt isteği exists kontrolünü geçerse unique index yakalar.
    if (err.code === 11000) return sendError(res, 409, "Bu e-posta ile kayıtlı bir kullanıcı zaten var");
    if (err instanceof mongoose.Error.ValidationError) {
      return sendError(res, 400, Object.values(err.errors).map((e) => e.message).join("; "));
    }
    next(err);
  }
}
