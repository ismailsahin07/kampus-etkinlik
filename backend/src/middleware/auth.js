// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// Geçerli token → req.user = { id } ve next(); değilse kendisi 401 döner, controller hiç çalışmaz.
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

export default function auth(req, res, next) {
  // İstemci token'ı şöyle gönderir: Authorization: Bearer eyJhbGciOi…
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Giriş gerekli: Authorization: Bearer <token> başlığı yok");
  }
  const token = header.slice("Bearer ".length).trim();
  if (!token) return unauthorized(res, "Giriş gerekli: token boş");

  let payload;
  try {
    // decode değil verify: imzayı da kontrol eder. Bozuk, başka secret'la imzalanmış
    // ya da süresi dolmuş token'da hata fırlatır.
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    const expired = err.name === "TokenExpiredError";
    return unauthorized(res, expired ? "Token süresi dolmuş, yeniden giriş yapın" : "Geçersiz token");
  }

  if (typeof payload.sub !== "string" || !mongoose.isObjectIdOrHexString(payload.sub)) {
    return unauthorized(res, "Geçersiz token");
  }

  req.user = { id: payload.sub };
  next();
}
