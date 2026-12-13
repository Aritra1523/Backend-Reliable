import { Router } from "express";
import * as projectController from "../controllers/projectController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  createProjectSchema,
  updateProjectSchema,
  createMilestoneSchema,
  updateMilestoneSchema,
} from "../validators/deliveryValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("admin", "manager", "developer"));

router.get("/", projectController.listProjects);
router.get("/:id", projectController.getProject);

router.post("/", authorizeRoles("admin", "manager"), validate(createProjectSchema), projectController.createProject);
router.patch("/:id", authorizeRoles("admin", "manager"), validate(updateProjectSchema), projectController.updateProject);
router.delete("/:id", authorizeRoles("admin"), projectController.deleteProject);

// Project milestones
router.post("/:id/milestones", authorizeRoles("admin", "manager"), validate(createMilestoneSchema), projectController.createMilestone);
router.patch("/:id/milestones/:milestoneId", authorizeRoles("admin", "manager"), validate(updateMilestoneSchema), projectController.updateMilestone);
router.delete("/:id/milestones/:milestoneId", authorizeRoles("admin", "manager"), projectController.deleteMilestone);

export default router;
