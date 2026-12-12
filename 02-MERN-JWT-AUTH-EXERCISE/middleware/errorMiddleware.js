const errorMiddleware = (err, req, res, next) => {
  // Mongoose validation failure
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  // MongoDB duplicate key error (e.g., duplicate email)
  if (err.code === 11000 || err.cause?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists",
    });
  }

  // Invalid ObjectId or Mongoose cast error
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: err.path === "_id" ? "Invalid user id" : `Invalid ${err.path} value`,
    });
  }

  // JWT expired error
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token expired, please login again",
    });
  }

  // JWT tampered or malformed error
  if (err.name === "JsonWebTokenError" || err.name === "NotBeforeError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }

  // Malformed JSON request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  // Expected operational errors (400, 401, 403, 404, etc.)
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Unexpected server errors (never expose internal stack traces)
  console.error("Unhandled error:", err.message);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

module.exports = errorMiddleware;
