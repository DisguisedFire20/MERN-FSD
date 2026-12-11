const errorMiddleware = (err, req, res, next) => {
  // Mongoose schema validation failure
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  // MongoDB duplicate key error (e.g., unique email violation)
  if (err.code === 11000 || err.cause?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists",
    });
  }

  // Invalid type or ObjectId cast error
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || "input"} value`,
    });
  }

  // Malformed JSON request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format in request body",
    });
  }

  // Expected operational errors (400, 404, etc.)
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Unexpected server errors (do not expose internal details)
  console.error("Unhandled error:", err.message);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

module.exports = errorMiddleware;
