import { Router } from "express";
import * as projectController from "../controllers/projectController.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { projectInputSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", projectController.getPublicProjects);
router.get("/:id", projectController.getProjectDetail);
router.post("/", requireAdmin, validateBody(projectInputSchema), projectController.createProject);
router.put("/:id", requireAdmin, validateBody(projectInputSchema), projectController.updateProject);
router.delete("/:id", requireAdmin, projectController.removeProject);

export default router;
