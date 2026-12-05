import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { requireAdmin } from "../middleware/auth.js";
import { loginRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema } from "../validators/schemas.js";

const router = Router();

router.post("/login", loginRateLimiter, validateBody(loginSchema), authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAdmin, authController.me);

export default router;
