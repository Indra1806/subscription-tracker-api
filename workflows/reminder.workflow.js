// reminder.workflow.js
// Smart subscription renewal reminder workflow using Upstash Workflow
import { serve } from "@upstash/workflow/express";

import Subscription from "../models/subscription.model.js";
import dayjs from "dayjs";
import { sendEmail } from "../config/sendEmail.js"; // Updated import path
import { generateReminderEmail } from "../utils/emailTemplates.js"; // Import the email template generator
import { 
  UPSTASH_WORKFLOW_API_URL, 
  UPSTASH_WORKFLOW_API_KEY,
  UPSTASH_CURRENT_SIGNING_KEY,
  UPSTASH_NEXT_SIGNING_KEY
} from "../config/env.js";

const REMINDERS = [7, 5, 2, 1]; // days before renewal

// Startup validation to ensure keys are present
if (!UPSTASH_CURRENT_SIGNING_KEY || !UPSTASH_NEXT_SIGNING_KEY) {
  console.error("\n❌ CRITICAL: Upstash Signing Keys are MISSING! Webhook authentication will fail.");
}

export const sendReminders = serve(async (context) => {
    const { subscriptionId } = context.requestPayload;

    // Fetch subscription details
    const subscription = await fetchSubscription(context, subscriptionId);
    if (!subscription || subscription.status !== "active") {
      console.log(`Subscription ${subscriptionId} not active or not found.`);
      return;
    }

    // Get a deterministic "now" for the entire workflow run
    const now = await context.run("get-current-time", () => {
      return dayjs().toISOString();
    });

    const renewalDate = dayjs(subscription.renewalDate);
    const currentTime = dayjs(now);

    // Stop workflow if renewal date has already passed
    if (renewalDate.isBefore(currentTime)) {
      console.log(`Renewal date has passed for subscription ${subscriptionId}.`);
      return;
    }

    // TEMPORARY TESTING ONLY: Send an immediate email to verify Nodemailer setup
    await context.run("send-initial-test-email", async () => {
      await triggerReminder(subscription, "TEST SETUP (Immediate)");
    });

    // Schedule reminders
    for (const daysBefore of REMINDERS) {
      const reminderDate = renewalDate.subtract(daysBefore, "day");
      
      // Use the deterministic currentTime for the check
      if (reminderDate.isAfter(currentTime)) {
        await context.sleepUntil(
          `wait-for-reminder-${daysBefore}-days`,
          reminderDate.toDate()
        );
      }

      // Always run the reminder if we reached this point after sleeping or if date passed
      await context.run(`send-reminder-${daysBefore}-days`, async () => {
        await triggerReminder(subscription, `${daysBefore} days before renewal`);
      });
    }
}, {
  // Provide the env variables explicitly so Upstash can verify the webhook signatures securely
  env: {
    QSTASH_URL: UPSTASH_WORKFLOW_API_URL,
    QSTASH_TOKEN: UPSTASH_WORKFLOW_API_KEY,
    QSTASH_CURRENT_SIGNING_KEY: UPSTASH_CURRENT_SIGNING_KEY,
    QSTASH_NEXT_SIGNING_KEY: UPSTASH_NEXT_SIGNING_KEY,
  }
});

// Utility: fetch subscription with user details
const fetchSubscription = async (context, subscriptionId) => {
  return await context.run("get-subscription", async () => {
    return Subscription.findById(subscriptionId).populate("userId", "username email");
  });
};

// Utility: trigger reminder (stubbed for email/SMS)
const triggerReminder = async (subscription, type) => {
  // Generate email content using the template utility
  const { subject, text, html } = generateReminderEmail(subscription, type);
  const recipientEmail = subscription.userId.email;

  try {
    await sendEmail({
      to: recipientEmail,
      subject,
      text,
      html,
    });
    console.log(`Email sent: ${type} reminder for ${subscription.serviceName} to ${recipientEmail}`);
  } catch (error) {
    console.error(`Failed to send email reminder for ${subscription.serviceName} to ${recipientEmail}:`, error.message);
  }
};