import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const skipInTest = () => env.NODE_ENV === "test";

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please wait 15 minutes and try again.",
  },
});

export const publicEnquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many enquiries submitted from this IP. Please try again later.",
  },
});
