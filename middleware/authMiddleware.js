import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { AUTH_COOKIE_NAME, verifyAccessToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    throw new ApiError(401, "Authentication required. Please sign in.");
  }

  const decoded = verifyAccessToken(token);
  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(401, "Account no longer exists.");
  }

  if (user.status !== "Active") {
    throw new ApiError(403, "Your account has been deactivated. Contact an administrator.");
  }

  req.user = user;
  next();
});

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required."));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. Requires one of the following roles: ${allowedRoles.join(", ")}.`
        )
      );
    }
    next();
  };
}
