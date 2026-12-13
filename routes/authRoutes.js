import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { authRateLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/authValidator.js";

const router = Router();

router.post("/login", authRateLimiter, validate(loginSchema), authController.login);
router.post("/logout", authController.logout);
router.post("/forgot-password", authRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post("/reset-password", authRateLimiter, validate(resetPasswordSchema), authController.resetPassword);

router.get("/me", authenticate, authController.getMe);
router.patch("/profile", authenticate, validate(updateProfileSchema), authController.updateProfile);
router.patch("/change-password", authenticate, validate(changePasswordSchema), authController.changePassword);

export default router;
