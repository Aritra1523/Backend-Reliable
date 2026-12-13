import { Router } from "express";
import * as analyticsController from "../controllers/analyticsController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/dashboard", authorizeRoles("admin", "manager", "developer"), analyticsController.getDashboard);
router.get("/reports", authorizeRoles("admin", "manager"), analyticsController.getReports);

export default router;
