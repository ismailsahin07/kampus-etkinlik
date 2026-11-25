import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEvents,
  getUpcomingEvents,
  getEventById,
  updateEvent,
} from "../controllers/event-controller.js";

const router = Router();

// GET /events         → etkinlikler; ?search= ve ?category= ile filtre
// GET /events/upcoming → bugün ve sonrası, tarihe göre sıralı
// GET /events/:id     → tek etkinlik; bulunamazsa 404
// POST /events        → yeni etkinlik; eksik alan varsa 400
// PATCH /events/:id   → gönderilen alanları günceller; 400 / 404
// DELETE /events/:id  → siler; 204 (gövde yok) / 404
router.get("/", getEvents);
// Sabit adres /:id'den önce: yoksa "upcoming" bir id sanılır → 404
router.get("/upcoming", getUpcomingEvents);
router.get("/:id", getEventById);
router.post("/", createEvent);
router.patch("/:id", updateEvent);
router.delete("/:id", deleteEvent);

export default router;
