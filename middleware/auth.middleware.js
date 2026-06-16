// authorize.js
// Middleware to protect routes by verifying JWT tokens.
// Ensures only authenticated users can access protected endpoints.

import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

/**
 * Authorization middleware
 * - Checks for a valid Bearer token in the Authorization header
 * - Verifies the token using JWT_SECRET
 * - Attaches the decoded userId to req.userId for downstream use
 * - Returns 401 Unauthorized if token is missing, malformed, invalid, or expired
 */
const authorize = async (req, res, next) => {
  try {
    // 1. Check for Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "Authorization header missing or malformed",
      });
    }

    // 2. Extract token from header
    const token = authHeader.split(" ")[1];

    // 3. Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // 4. Attach userId to request object for controllers to use
    req.userId = decoded.userId;

    // 5. Continue to next middleware/controller
    next();
  } catch (error) {
    console.error("Authorization error:", error.message);
    return res.status(401).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
};

export default authorize;
