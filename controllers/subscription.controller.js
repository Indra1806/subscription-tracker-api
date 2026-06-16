// subscription.controller.js
// Handles CRUD operations for subscriptions

import Subscription from "../models/subscription.model.js";
// Import the pre-initialized workflowClient from the config file
import { SERVER_URL } from '../config/env.js';
import { workflowClient } from '../config/qstash.js'; // Corrected path and import

/**
 * Create a new subscription
 */
export const createSubscription = async (req, res, next) => { // Retain 'next' for error handling
  try {
    const { serviceName, price, frequency, category, paymentMethod, startDate, currency } = req.body; // Add currency
    const userId = req.userId; // set by auth middleware

    // Validation
    if (!serviceName || !price || !frequency || !startDate) {
      return res.status(400).json({
        success: false,
        error: "Service name, price, frequency, and start date are required.",
      });
    }

    const subscription = new Subscription({
      userId,
      serviceName,
      price,
      frequency,
      category,
      paymentMethod,
      currency, // Add currency
      subscriptionDate: new Date(),
      startDate,
    });

    await subscription.save(); // Save the new subscription to MongoDB

    // --- ADD THIS BLOCK TO TRIGGER THE UPSTASH WORKFLOW ---
    try {
      const workflowUrl = `${SERVER_URL}/api/v1/workflow/send-reminders`;
      console.log(`\n[DEBUG] 📡 Telling Upstash to send webhooks to: ${workflowUrl}\n`);

      // Start an instance of your 'sendReminders' workflow
      const workflowInstance = await workflowClient.trigger({
        url: workflowUrl,
        body: {
          subscriptionId: subscription._id.toString(),
        },
      });
      console.log(`Upstash Workflow 'sendReminders' started with ID: ${workflowInstance.workflowRunId}`);
      // You might want to store workflowInstance.workflowId in your subscription record
      // for future reference or cancellation.
    } catch (workflowError) {
      console.error('Failed to start Upstash Workflow for reminders:', workflowError);
      // IMPORTANT: Decide how to handle workflow initiation failures.
      // Log the error but still return success for subscription creation.
      // The subscription is created, but reminders might not be scheduled.
      // A separate mechanism would be needed to retry failed workflow initiations.
    }
    // --- END ADDITION ---

    res.status(201).json({
      success: true,
      subscription,
      message: "Subscription created successfully and reminder workflow initiated.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all subscriptions for the logged-in user
 */
export const getSubscriptions = async (req, res, next) => {
  try {
    const userId = req.userId;
    const subscriptions = await Subscription.find({ userId });
    res.status(200).json({ success: true, subscriptions });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a subscription
 */
export const updateSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { serviceName, price, frequency, category, paymentMethod, startDate, status } = req.body;
    const userId = req.userId;

    const subscription = await Subscription.findOne({ _id: id, userId });
    if (!subscription) {
      return res.status(404).json({ success: false, error: "Subscription not found" });
    }

    if (serviceName) subscription.serviceName = serviceName;
    if (price !== undefined) subscription.price = price;
    if (frequency) subscription.frequency = frequency;
    if (category) subscription.category = category;
    if (paymentMethod) subscription.paymentMethod = paymentMethod;
    if (startDate) subscription.startDate = startDate;
    if (status) subscription.status = status;

    // subscription.updatedAt is automatically managed by timestamps: true

    await subscription.save();

    res.status(200).json({
      success: true,
      subscription,
      message: "Subscription updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a subscription
 */
export const deleteSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const subscription = await Subscription.findOneAndDelete({ _id: id, userId });
    if (!subscription) {
      return res.status(404).json({ success: false, error: "Subscription not found" });
    }

    res.status(200).json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
