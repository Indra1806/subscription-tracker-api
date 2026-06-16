// Centralized functions for generating email templates

import dayjs from "dayjs";

/**
 * Generates the content for a subscription renewal reminder email.
 * @param {object} subscription - The subscription object, including userId (populated with username, email).
 * @param {string} reminderType - A string describing the reminder (e.g., "7 days before renewal").
 * @returns {{subject: string, text: string, html: string}} An object containing the email subject, plain text, and HTML content.
 */
export const generateReminderEmail = (subscription, reminderType) => {
    const serviceName = subscription.serviceName;
    const username = subscription.userId.username;
    const renewalDateFormatted = dayjs(subscription.renewalDate).format('MMMM D, YYYY');
    const price = subscription.price;
    const currency = subscription.currency;

    const subject = `🔔 Reminder: Your ${serviceName} Subscription Renews ${reminderType}`;

    const text = `
Hello ${username},

This is a friendly reminder that your subscription for ${serviceName} is scheduled to renew ${reminderType}.

Service: ${serviceName}
Renewal Date: ${renewalDateFormatted}
Amount: ${currency} ${price}

Please ensure your payment method is up to date to avoid any service interruptions.

If you wish to manage or cancel your subscription, please visit your account settings on SUBS-TRACKER.

Thank you for using SUBS-TRACKER!

Best regards,
The SUBS-TRACKER Team
`;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #eee; border-radius: 8px; background-color: #f9f9f9; }
        .header { background-color: #4CAF50; color: white; padding: 10px 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 20px; }
        .footer { text-align: center; font-size: 0.8em; color: #777; margin-top: 20px; }
        .button { display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Subscription Renewal Reminder</h2>
        </div>
        <div class="content">
            <p>Hello <strong>${username}</strong>,</p>
            <p>This is a friendly reminder that your subscription for <strong>${serviceName}</strong> is scheduled to renew <strong>${reminderType}</strong>.</p>
            <p><strong>Details:</strong></p>
            <ul>
                <li><strong>Service:</strong> ${serviceName}</li>
                <li><strong>Renewal Date:</strong> ${renewalDateFormatted}</li>
                <li><strong>Amount:</strong> ${currency} ${price}</li>
            </ul>
            <p>Please ensure your payment method is up to date to avoid any service interruptions.</p>
            <p>If you wish to manage or cancel your subscription, please visit your account settings on SUBS-TRACKER.</p>
            <a href="[YOUR_APP_URL]/dashboard" class="button">Manage Subscriptions</a>
            <p>Thank you for using SUBS-TRACKER!</p>
            <p>Best regards,<br>The SUBS-TRACKER Team</p>
        </div>
        <div class="footer">
            <p>&copy; ${dayjs().year()} SUBS-TRACKER. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;

    return { subject, text, html };
};