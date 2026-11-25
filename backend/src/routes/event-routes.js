import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEvents,
  getEventById,
  updateEvent,
} from "../controllers/event-controller.js";

const router = Router();

// GET /events         → etkinlikler; ?search= ve ?category= ile filtre
// GET /events/:id     → tek etkinlik; bulunamazsa 404
// POST /events        → yeni etkinlik; eksik alan varsa 400
// PATCH /events/:id   → gönderilen alanları günceller; 400 / 404
// DELETE /events/:id  → siler; 204 (gövde yok) / 404
router.get("/", getEvents);
router.get("/:id", getEventById);
router.post("/", createEvent);
router.patch("/:id", updateEvent);
router.delete("/:id", deleteEvent);

export default router;
