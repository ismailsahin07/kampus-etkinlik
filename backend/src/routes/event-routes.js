import { Router } from "express";
import { createEvent, getAllEvents, getEventById } from "../controllers/event-controller.js";

const router = Router();

// GET /events         → tüm etkinlikler
// GET /events/:id     → tek etkinlik; bulunamazsa 404
// POST /events        → yeni etkinlik; eksik alan varsa 400
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post("/", createEvent);

export default router;
