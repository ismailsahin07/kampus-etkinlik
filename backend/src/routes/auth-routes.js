import { Router } from "express";
import { login, me, register } from "../controllers/auth-controller.js";
import auth from "../middleware/auth.js";

const router = Router();

// POST /auth/register → yeni kullanıcı; 201 / 400 / 409
// POST /auth/login    → { token, user }; 200 / 400 / 401
// GET  /auth/me       → önce auth (token kontrolü), sonra me; 200 / 401
router.post("/register", register);
router.post("/login", login);
router.get("/me", auth, me);

export default router;
