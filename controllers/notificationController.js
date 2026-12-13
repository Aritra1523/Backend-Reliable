import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as notificationService from "../services/notificationService.js";

export const listNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.listUserNotifications(req.user._id);
  res.status(200).json(new ApiResponse(200, "Notifications fetched", data));
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(req.params.id, req.user._id);
  res.status(200).json(new ApiResponse(200, "Notification marked as read", { notification }));
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllNotificationsRead(req.user._id);
  res.status(200).json(new ApiResponse(200, "All notifications marked as read"));
});
