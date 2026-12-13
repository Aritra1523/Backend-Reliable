import { Notification } from "../models/Notification.js";
import { ApiError } from "../utils/ApiError.js";

export async function listUserNotifications(userId, limit = 25) {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);
  return { notifications, unreadCount };
}

export async function markNotificationRead(notificationId, userId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw new ApiError(404, "Notification not found.");
  }
  return notification;
}

export async function markAllNotificationsRead(userId) {
  await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
  return true;
}
