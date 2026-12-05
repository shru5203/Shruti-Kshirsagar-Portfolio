import { Router } from "express";
import * as skillController from "../controllers/skillController.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { skillInputSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", skillController.getSkills);
router.post("/", requireAdmin, validateBody(skillInputSchema), skillController.createSkill);
router.put("/:id", requireAdmin, validateBody(skillInputSchema), skillController.updateSkill);
router.delete("/:id", requireAdmin, skillController.removeSkill);

export default router;
