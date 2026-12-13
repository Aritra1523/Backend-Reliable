import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

function isEmailConfigured() {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

function getTransporter() {
  if (!transporter && isEmailConfigured()) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      secure: Number(env.SMTP_PORT) === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, text, html }) {
  if (!isEmailConfigured()) {
    if (env.NODE_ENV === "development") {
      console.log(`[Email Skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
    }
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  try {
    const mailer = getTransporter();
    await mailer.sendMail({
      from: env.SMTP_FROM || env.SMTP_USER,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error("[Email Error]:", error.message);
    return { sent: false, reason: error.message };
  }
}
