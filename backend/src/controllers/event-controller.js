// /events iş mantığı: veriler MongoDB'den okunur ve oraya yazılır.
// Express 4 async hataları kendisi yakalamaz; her fonksiyon hatayı next(err) ile
// app.js'teki hata yakalayıcıya verir, sunucu çökmez.
import mongoose from "mongoose";
import Event from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// PATCH ile değiştirilebilen alanlar; diğerleri 400 döner.
const EDITABLE_FIELDS = ["title", "category", "date", "time", "location", "description", "capacity", "image"];
// owner da değiştirilemez: etkinlik başkasının üzerine geçirilemesin.
const PROTECTED_FIELDS = ["_id", "owner", "createdAt", "updatedAt", "__v"];

// Hata biçimi her yerde aynı: { "error": { "message": "…" } }
function notFound(res) {
  return res.status(404).json({ error: { message: "Etkinlik bulunamadı" } });
}

function badRequest(res, message, details) {
  return res.status(400).json({ error: details ? { message, details } : { message } });
}

// Şema kuralına uymayan (ValidationError) ya da tipi yanlış (CastError) veri → 400.
// Başka bir hataysa false döner; çağıran onu next(err) ile 500'e verir.
function sendInvalidData(err, res) {
  if (err instanceof mongoose.Error.ValidationError) {
    // Her hatalı alan için Türkçe mesaj: { title: "title zorunludur", ... }
    const details = Object.fromEntries(
      Object.entries(err.errors).map(([field, e]) => [field, e.message]),
    );
    badRequest(res, Object.values(details).join("; "), details);
    return true;
  }
  if (err instanceof mongoose.Error.CastError) {
    // PATCH'te yanlış tarih/sayı burada yakalanır (create'te ValidationError içinde gelir).
    badRequest(res, err.message, { [err.path]: err.message });
    return true;
  }
  return false;
}

// GET /events - etkinlikler, tarihe göre sıralı
//   ?search=atölye   → başlıkta geçenler (büyük/küçük harf fark etmez)
//   ?category=Atölye → sadece o kategori; ikisi birlikte de kullanılabilir
export const getEvents = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    // ?search=a&search=b gibi dizi gelirse yok sayılır (string değil)
    if (typeof category === "string" && category.trim()) filter.category = category.trim();
    if (typeof search === "string" && search.trim()) {
      // ( * ? gibi işaretler regex'i bozmasın (yoksa ?search=( → 500)
      const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: safe, $options: "i" };
    }

    const events = await Event.find(filter).sort({ date: 1, time: 1 });
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
};

// GET /events/upcoming - bugün ve sonrası, en yakın önce
// date veritabanında Date olduğu için $gte ve sort tarihi tarih olarak karşılaştırır.
export const getUpcomingEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({ date: 1, time: 1 });
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
};

// GET /events/:id - tek etkinlik; olmayan veya geçersiz id → 404
export const getEventById = async (req, res, next) => {
  try {
    // "olmayan-id" gibi ObjectId biçiminde olmayan bir değer veritabanına hiç sorulmaz.
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);

    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
};

// POST /events - yeni etkinlik; eksik/geçersiz alan → 400
export const createEvent = async (req, res, next) => {
  try {
    // Sadece bilinen alanlar alınır: _id, createdAt gibi alanlar dışarıdan yazılamaz.
    // Body'de "owner" olsa bile alınmaz; owner aşağıda token'dan gelir.
    const { title, category, date, time, location, description, capacity, image } =
      req.body ?? {};
    const event = await Event.create({
      title,
      category,
      date,
      time,
      location,
      description,
      capacity,
      image,
      owner: req.user.id, // auth middleware'inin imzalı token'dan çıkardığı kullanıcı
    });
    res.status(201).json(event);
  } catch (err) {
    if (!sendInvalidData(err, res)) next(err);
  }
};

// PATCH /events/:id - sadece gönderilen alanlar değişir; güncel kayıt döner
export const updateEvent = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);

    const body = req.body ?? {};
    const fields = Array.isArray(body) ? [] : Object.keys(body);
    if (fields.length === 0) return badRequest(res, "Gövde boş: değiştirilecek en az bir alan gönderin");

    const locked = fields.filter((k) => PROTECTED_FIELDS.includes(k));
    if (locked.length > 0) return badRequest(res, `${locked.join(", ")} değiştirilemez`);

    // "$set" gibi işleçler ya da şemada olmayan alanlar sessizce yok sayılmasın.
    const unknown = fields.filter((k) => !EDITABLE_FIELDS.includes(k));
    if (unknown.length > 0) return badRequest(res, `Bilinmeyen alan: ${unknown.join(", ")}`);

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // yoksa yanıtta eski hâli döner
      runValidators: true, // yoksa enum, min/max gibi kurallar güncellemede çalışmaz
    });
    if (!event) return notFound(res);
    res.status(200).json(event);
  } catch (err) {
    if (!sendInvalidData(err, res)) next(err);
  }
};

// DELETE /events/:id - silindi: 204, gövde yok; olmayan ya da zaten silinmiş id → 404
export const deleteEvent = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);

    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return notFound(res); // ikinci silme de buraya düşer
    res.status(204).end(); // 204'ün gövdesi olmaz: res.json() yazılmaz
  } catch (err) {
    next(err);
  }
};
