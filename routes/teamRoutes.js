import { Router } from "express";
import * as teamController from "../controllers/teamController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { createEmployeeSchema, updateEmployeeSchema } from "../validators/deliveryValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("admin", "manager"));

router.get("/", teamController.listTeam);
router.post("/", authorizeRoles("admin"), validate(createEmployeeSchema), teamController.createMember);
router.patch("/:id", authorizeRoles("admin"), validate(updateEmployeeSchema), teamController.updateMember);
router.patch("/:id/toggle-status", authorizeRoles("admin"), teamController.toggleStatus);

export default router;
