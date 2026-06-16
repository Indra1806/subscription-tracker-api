// subscription.routes.js
// Routes for subscription management

import express from "express";
import {
  createSubscription,
  getSubscriptions,
  updateSubscription,
  deleteSubscription,
} from "../controllers/subscription.controller.js";

import Subscription from "../models/subscription.model.js"; // Import the Subscription model
import authorize from "../middleware/auth.middleware.js";

const subscriptionRouter = express.Router();

// Base path: /api/v1/subscriptions

// Get all subscriptions (admin or debug route)
subscriptionRouter.get("/", authorize, getSubscriptions);

// Get subscription by ID
subscriptionRouter.get("/:id", authorize, async (req, res, next) => {
  try {
    const { id } = req.params;
    // Ensure the user can only access their own subscriptions
    const subscription = await Subscription.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!subscription) {
      return res.status(404).json({ success: false, error: "Subscription not found" });
    }
    res.status(200).json({ success: true, subscription });
  } catch (error) {
    next(error);
  }
});

// Create a new subscription
subscriptionRouter.post("/", authorize, createSubscription);

// Update a subscription by ID
subscriptionRouter.put("/:id", authorize, updateSubscription);

// Delete a subscription by ID
subscriptionRouter.delete("/:id", authorize, deleteSubscription);

// Get all subscriptions for the authenticated user (matching req.params.userId)
subscriptionRouter.get("/user/:userId", authorize, async (req, res, next) => {
  try {
    const { userId } = req.params;
    // Security check: Ensure the requested userId matches the authenticated user's ID
    if (req.userId !== userId) {
      return res.status(403).json({ success: false, error: "Unauthorized: You can only view your own subscriptions." });
    }
    const subscriptions = await Subscription.find({ userId: req.userId });
    res.status(200).json({ success: true, subscriptions });
  } catch (error) {
    next(error);
  }
});

// Removed: DELETE /user/:userId - This route was a security vulnerability, allowing any authenticated user to cancel another user's subscriptions.
// If this functionality is needed, it should be implemented with robust admin-level authorization.

// Get all subscriptions for a specific service
subscriptionRouter.get("/service/:serviceId", authorize, async (req, res, next) => {
  try {
    const { serviceId } = req.params;
    // Filter by authenticated user's ID to show only their subscriptions for the service
    const subscriptions = await Subscription.find({
      userId: req.userId,
      serviceName: serviceId,
    });
    res.status(200).json({ success: true, subscriptions });
  } catch (error) {
    next(error);
  }
});

// Get upcoming renewals for the authenticated user (matching req.params.userId)
subscriptionRouter.get("/user/:userId/upcoming-renewals", authorize, async (req, res, next) => {
  try {
    const { userId } = req.params;
    // Security check: Ensure the requested userId matches the authenticated user's ID
    if (req.userId !== userId) {
      return res.status(403).json({ success: false, error: "Unauthorized: You can only view your own upcoming renewals." });
    }
    const now = new Date();
    const upcoming = await Subscription.find({
      userId,
      renewalDate: { $gte: now },
    }).sort({ renewalDate: 1 });
    res.status(200).json({ success: true, upcoming });
  } catch (error) {
    next(error);
  }
});

export default subscriptionRouter;
