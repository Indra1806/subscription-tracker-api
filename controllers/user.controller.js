// user.controller.js
// Handles user CRUD operations and authentication

import User from "../models/user.model.js"; // Only User model needed for CRUD
import bcrypt from "bcryptjs"; // For password hashing

/**
 * Get all users
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID
 */
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Security check: A user can only view their own profile unless they are an admin
    if (req.userId !== id) {
      return res.status(403).json({ success: false, error: "Unauthorized: You can only view your own profile." });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, username, password } = req.body;
    // Security check: A user can only update their own profile unless they are an admin
    if (req.userId !== id) {
      return res.status(403).json({ success: false, error: "Unauthorized: You can only update your own profile." });
    }


    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    if (email) user.email = email;
    if (username) user.username = username;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);
    }

    await user.save();
    res.status(200).json({ success: true, user, message: "User updated successfully" });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user
 */
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Security check: A user can only delete their own profile unless they are an admin
    if (req.userId !== id) {
      return res.status(403).json({ success: false, error: "Unauthorized: You can only delete your own profile." });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }
    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};
