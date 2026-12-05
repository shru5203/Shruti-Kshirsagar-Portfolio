import { Router } from "express";
import * as contactController from "../controllers/contactController.js";
import { contactRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { contactInputSchema } from "../validators/schemas.js";

const router = Router();

router.post("/", contactRateLimiter, validateBody(contactInputSchema), contactController.submitContact);

export default router;
