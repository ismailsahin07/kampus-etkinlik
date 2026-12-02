import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEvents,
  getUpcomingEvents,
  getEventById,
  updateEvent,
} from "../controllers/event-controller.js";
import auth from "../middleware/auth.js";

const router = Router();

// GET /events         → etkinlikler; ?search= ve ?category= ile filtre
// GET /events/upcoming → bugün ve sonrası, tarihe göre sıralı
// GET /events/:id     → tek etkinlik; bulunamazsa 404
// POST /events        → yeni etkinlik (token gerekli); 201 / 400 / 401
// PATCH /events/:id   → gönderilen alanları günceller (sadece sahibi); 200 / 400 / 401 / 403 / 404
// DELETE /events/:id  → siler (sadece sahibi); 204 / 401 / 403 / 404
// GET'ler serbest; yazma işlemlerinden önce auth middleware'i çalışır.
router.get("/", getEvents);
// Sabit adres /:id'den önce: yoksa "upcoming" bir id sanılır → 404
router.get("/upcoming", getUpcomingEvents);
router.get("/:id", getEventById);
router.post("/", auth, createEvent);
router.patch("/:id", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;
