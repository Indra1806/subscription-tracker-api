// errorMiddleware.js
// Centralized error handler for Mongoose and general server errors.
// This middleware ensures consistent error responses across the application.

const errorMiddleware = (err, req, res, next) => {
  // Log the raw error object for debugging (stack trace, details)
  console.error("Error caught by middleware:", err);

  /**
   * Handle invalid MongoDB ObjectId errors
   * Example: accessing a resource with a malformed ID
   */
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      success: false,
      error: "Invalid ObjectId",
      details: err.value,
    });
  }

  /**
   * Handle duplicate key errors (e.g., unique fields like email already exist)
   * MongoDB throws code 11000 for duplicate key violations
   */
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: "Duplicate Key Error",
      details: err.keyValue,
    });
  }

  /**
   * Handle validation errors (e.g., schema validation failures)
   * Collect all validation messages into an array for better feedback
   */
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      details: messages,
    });
  }

  /**
   * Default fallback for unhandled errors
   * Ensures the client always receives a structured response
   */
  return res.status(500).json({
    success: false,
    error: "Server Error",
    details: err.message || "Internal Server Error",
  });
};

export default errorMiddleware;
