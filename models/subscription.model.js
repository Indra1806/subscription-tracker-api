// subscription.model.js
// Mongoose schema for managing user subscriptions

import dayjs from "dayjs"; // For accurate date calculations
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    subscriptionDate: {
      type: Date,
      required: true,
    },

    renewalDate: {
      type: Date,
      required: false, // auto-calculated if missing
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 3, // ISO currency code (e.g., USD, INR)
    },

    status: {
      type: String,
      enum: ["active", "canceled", "paused"],
      default: "active",
      required: true,
    },

    frequency: {
      type: String,
      enum: ["monthly", "yearly"],
      default: "monthly",
      required: true,
    },

    category: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    paymentMethod: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    startDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return !this.renewalDate || value <= this.renewalDate;
        },
        message: "Start date must be before or equal to renewal date",
      },
    },

    endDate: {
      type: Date,
    },
  },
  {
    timestamps: true, // auto-manages createdAt & updatedAt
  }
);

// Auto-calculate renewalDate if missing, based on frequency
subscriptionSchema.pre("validate", async function () { // Changed to async, removed 'next' parameter
  if (!this.renewalDate && this.subscriptionDate && this.isNew) { // Only calculate for new subscriptions if renewalDate is missing
    let calculatedRenewalDate = dayjs(this.subscriptionDate);
    if (this.frequency === "monthly") {
      calculatedRenewalDate = calculatedRenewalDate.add(1, 'month');
    } else if (this.frequency === "yearly") {
      calculatedRenewalDate = calculatedRenewalDate.add(1, 'year');
    }
    this.renewalDate = calculatedRenewalDate.toDate();
  }

  // Auto-update status if renewal date has passed
  if (this.renewalDate && this.renewalDate < new Date()) {
    this.status = "canceled";
  }

  // No explicit next() call needed for async hooks
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
