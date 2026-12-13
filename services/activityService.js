import { Activity } from "../models/Activity.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import { sendEmail } from "../utils/email.js";

export async function logActivity({ actor, action, entityType, entityId, summary }) {
  try {
    await Activity.create({ actor: actor || null, action, entityType, entityId, summary });
  } catch (error) {
    console.error("[Activity Log Error]:", error.message);
  }
}

export async function createNotification({
  recipient,
  title,
  message,
  type = "system",
  link = "/dashboard",
  sendEmailCopy = false,
}) {
  if (!recipient) return null;
  try {
    const notification = await Notification.create({ recipient, title, message, type, link });
    if (sendEmailCopy) {
      const user = await User.findById(recipient).select("email notificationPrefs status");
      if (user && user.status === "Active" && user.notificationPrefs?.emailAlerts !== false) {
        await sendEmail({ to: user.email, subject: `[AgencyFlow] ${title}`, text: message });
      }
    }
    return notification;
  } catch (error) {
    console.error("[Notification Error]:", error.message);
    return null;
  }
}

export async function notifyRoles(roles, payload) {
  try {
    const users = await User.find({ role: { $in: roles }, status: "Active" }).select("_id");
    await Promise.all(users.map((u) => createNotification({ ...payload, recipient: u._id })));
  } catch (error) {
    console.error("[Notify Roles Error]:", error.message);
  }
}
