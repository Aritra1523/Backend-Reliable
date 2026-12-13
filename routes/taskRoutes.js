import { Router } from "express";
import * as taskController from "../controllers/taskController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  createCommentSchema,
} from "../validators/deliveryValidator.js";

const router = Router();

router.use(authenticate, authorizeRoles("admin", "manager", "developer"));

router.get("/", taskController.listTasks);
router.post("/", authorizeRoles("admin", "manager"), validate(createTaskSchema), taskController.createTask);
router.patch("/:id", authorizeRoles("admin", "manager"), validate(updateTaskSchema), taskController.updateTask);
router.patch("/:id/status", validate(updateTaskStatusSchema), taskController.updateTaskStatus);
router.delete("/:id", authorizeRoles("admin", "manager"), taskController.deleteTask);

// Task work updates / comments
router.get("/:id/comments", taskController.listComments);
router.post("/:id/comments", validate(createCommentSchema), taskController.addComment);

export default router;
