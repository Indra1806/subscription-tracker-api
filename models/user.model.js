// user.model.js
// Mongoose schema for application users

import bcrypt from "bcryptjs"; // Import bcrypt directly for instance method
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^\S+@\S+\.\S+$/, // basic email validation
    },

    passwordHash: {
      type: String,
      required: true,
      minlength: 60,
      maxlength: 60, // bcrypt hash length
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // auto-manages createdAt & updatedAt
  }
);

// Instance method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Virtual field example (optional): full profile info
userSchema.virtual("profile").get(function () {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    role: this.role,
  };
});

const User = mongoose.model("User", userSchema);

export default User;
