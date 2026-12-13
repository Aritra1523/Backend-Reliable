import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "../utils/token.js";
import * as authService from "../services/authService.js";

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(200).json(new ApiResponse(200, "Signed in successfully", { user }));
});

export const logout = asyncHandler(async (req, res) => {
  const options = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
  });
  res.status(200).json(new ApiResponse(200, "Signed out successfully"));
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  res.status(200).json(new ApiResponse(200, "Session active", { user }));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateUserProfile(req.user._id, req.body);
  res.status(200).json(new ApiResponse(200, "Profile updated successfully", { user }));
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changeUserPassword(req.user._id, req.body);
  res.status(200).json(new ApiResponse(200, "Password updated successfully"));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body.email);
  res.status(200).json(
    new ApiResponse(200, "If an account exists for that email, a password reset link has been sent.")
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetUserPassword(req.body);
  res.status(200).json(new ApiResponse(200, "Password has been reset. You can now sign in."));
});
