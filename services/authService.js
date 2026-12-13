import crypto from "crypto";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { signAccessToken } from "../utils/token.js";
import { sendEmail } from "../utils/email.js";
import { env } from "../config/env.js";

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() })
    .select("+password")
    .populate("clientId", "companyName status");

  if (!user) throw new ApiError(401, "Invalid email or password.");
  if (user.status !== "Active") {
    throw new ApiError(403, "Your account is inactive. Please contact an administrator.");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) throw new ApiError(401, "Invalid email or password.");

  const token = signAccessToken(user);
  return { user: user.toJSON(), token };
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId).populate("clientId", "companyName status");
  if (!user) throw new ApiError(404, "User account not found.");
  return user;
}

export async function updateUserProfile(userId, payload) {
  const allowedUpdates = {};
  if (payload.name !== undefined) allowedUpdates.name = payload.name;
  if (payload.phone !== undefined) allowedUpdates.phone = payload.phone;
  if (payload.designation !== undefined) allowedUpdates.designation = payload.designation;
  if (payload.profilePhoto !== undefined) allowedUpdates.profilePhoto = payload.profilePhoto;
  if (payload.notificationPrefs !== undefined) allowedUpdates.notificationPrefs = payload.notificationPrefs;

  const user = await User.findByIdAndUpdate(userId, allowedUpdates, {
    new: true,
    runValidators: true,
  }).populate("clientId", "companyName status");

  if (!user) throw new ApiError(404, "User not found.");
  return user;
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new ApiError(404, "User not found.");

  const matches = await user.comparePassword(currentPassword);
  if (!matches) throw new ApiError(400, "Current password is incorrect.");

  user.password = newPassword;
  await user.save();
  return true;
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase(), status: "Active" });
  if (!user) return { dispatched: true };

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "AgencyFlow Password Reset Request",
    text: `Reset your AgencyFlow password within 30 minutes using this link: ${resetUrl}`,
  });

  return { dispatched: true };
}

export async function resetUserPassword({ token, newPassword }) {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select("+password +resetPasswordToken +resetPasswordExpires");

  if (!user) throw new ApiError(400, "Reset token is invalid or has expired.");

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  return true;
}
