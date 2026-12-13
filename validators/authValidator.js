import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  designation: z.string().trim().max(100).optional(),
  profilePhoto: z.string().trim().url("Profile photo must be a valid URL").or(z.literal("")).optional(),
  notificationPrefs: z
    .object({
      emailAlerts: z.boolean().optional(),
      deadlineAlerts: z.boolean().optional(),
    })
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Reset token is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(128),
});
