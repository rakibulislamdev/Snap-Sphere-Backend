const errorHandler = (err, req, res, next) => {
  console.error("Error log:", err);

  // Handle different types of errors
  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation error",
      details: err.message,
    });
  }

  if (err.name === "MongoError" && err.code === 11000) {
    return res.status(400).json({
      message: "Duplicate key error",
      field: Object.keys(err.keyPattern)[0],
    });
  }

  if (err.name === "UnauthorizedError") {
    return res.status(401).json({
      message: "Unauthorized access",
    });
  }

  // Default server error
  res.status(500).json({
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : null,
  });
};

module.exports = { errorHandler };
