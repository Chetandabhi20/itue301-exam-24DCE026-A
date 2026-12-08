/**
 * Global error handler middleware
 * Maps MongoDB and other errors to appropriate HTTP responses
 */
function errorHandler(err, req, res, next) {
  console.error(err);

  // ValidationError from Mongoose
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Duplicate key error (11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    let message;
    if (field === 'email') {
      message = 'Email is already registered';
    } else {
      message = `Duplicate value for ${field}`;
    }
    return res.status(409).json({
      success: false,
      message
    });
  }

  // CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`
    });
  }

  // Bad JSON in request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }

  // Default server error
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
}

module.exports = errorHandler;