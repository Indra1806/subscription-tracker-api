// auth.controller.js
// Handles user authentication: signup, signin, and signout

import mongoose from "mongoose";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRATION } from "../config/env.js";

/**
 * User Registration (Sign Up)
 * - Validates required fields
 * - Checks for existing user
 * - Hashes password securely
 * - Creates user in DB with transaction
 * - Returns JWT token
 */
export const signUp = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { email, password, username } = req.body;

    // Explicit validation
    if (!email || !password || !username) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: "Email, password, and username are required.",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        error: "User with this email already exists.",
      });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user (note: use consistent field naming in schema)
    const [newUser] = await User.create(
      [{ email, username, passwordHash: hashedPassword }],
      { session }
    );

    // Generate JWT token
    const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRATION,
    });

    await session.commitTransaction();
    res.status(201).json({
      success: true,
      user: newUser,
      message: "User created successfully",
      token,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * User Login (Sign In)
 * - Validates credentials
 * - Compares hashed password
 * - Returns JWT token
 */
export const signIn = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRATION,
    });

    res.status(200).json({
      success: true,
      user,
      message: "User signed in successfully",
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * User Logout (Sign Out)
 * - Stateless JWT logout is handled client-side
 * - Server simply acknowledges logout
 */
export const signOut = (req, res, next) => {
  res.status(200).json({
    success: true,
    message: "User signed out successfully",
  });
};
