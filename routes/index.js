import { Router } from "express";
import authRoutes from "./authRoutes.js";
import leadRoutes from "./leadRoutes.js";
import clientRoutes from "./clientRoutes.js";
import projectRoutes from "./projectRoutes.js";
import taskRoutes from "./taskRoutes.js";
import teamRoutes from "./teamRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";
import portalRoutes from "./portalRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/leads", leadRoutes);
router.use("/clients", clientRoutes);
router.use("/projects", projectRoutes);
router.use("/tasks", taskRoutes);
router.use("/team", teamRoutes);
router.use("/notifications", notificationRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/portal", portalRoutes);

export default router;
