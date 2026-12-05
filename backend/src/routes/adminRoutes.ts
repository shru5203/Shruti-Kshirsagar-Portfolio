import { Router } from "express";
import * as authController from "../controllers/authController.js";
import * as contactController from "../controllers/contactController.js";
import * as projectController from "../controllers/projectController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(requireAdmin);

router.get("/stats", authController.stats);
router.get("/projects", projectController.getAllProjectsAdmin);
router.get("/messages", contactController.getMessages);
router.patch("/messages/:id/read", contactController.toggleRead);
router.delete("/messages/:id", contactController.removeMessage);

export default router;
