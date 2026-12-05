import { Router } from "express";
import * as experienceController from "../controllers/experienceController.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { experienceInputSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", experienceController.getExperiences);
router.post("/", requireAdmin, validateBody(experienceInputSchema), experienceController.createExperience);
router.put("/:id", requireAdmin, validateBody(experienceInputSchema), experienceController.updateExperience);
router.delete("/:id", requireAdmin, experienceController.removeExperience);

export default router;
