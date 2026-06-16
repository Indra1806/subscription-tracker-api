// sendEmail.js
// Centralized, reusable email sending utility using Nodemailer

import nodemailer from "nodemailer";
import { EMAIL_USER, EMAIL_PASSWORD } from "./env.js";

/**
 * Configure Nodemailer transporter
 * - Default: Gmail SMTP
 * - Easily adaptable for other providers (SendGrid, Outlook, etc.)
 */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
  // Optional TLS settings for custom SMTP servers
  // tls: { rejectUnauthorized: false },
});

/**
 * Sends an email using the configured transporter.
 * Supports both plain text and HTML formats.
 *
 * @param {Object} options - Email configuration object
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Subject line
 * @param {string} options.text - Plain text body
 * @param {string} [options.html] - HTML body (optional)
 * @param {string} [options.from] - Custom sender address (optional)
 * @returns {Promise<object>} - Resolves with sending info or throws error
 */
export const sendEmail = async ({ to, subject, text, html, from }) => {
  try {
    if (!to || !subject || (!text && !html)) {
      throw new Error("Missing required email parameters (to, subject, body).");
    }

    const mailOptions = {
      from: from || EMAIL_USER,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent successfully to ${to}: ${info.messageId}`);
    return {
      success: true,
      messageId: info.messageId,
      response: info.response,
    };
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

/**
 * Health check utility to verify transporter configuration.
 * Useful for startup diagnostics or CI/CD validation.
 */
export const verifyEmailTransporter = async () => {
  try {
    await transporter.verify();
    console.log("✅ Email transporter verified and ready to send messages.");
  } catch (error) {
    console.error("❌ Email transporter verification failed:", error.message);
    throw new Error("Email transporter configuration invalid.");
  }
};
