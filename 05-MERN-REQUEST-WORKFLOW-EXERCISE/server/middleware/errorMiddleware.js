function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  let errors;
  if (error.code === 11000) {
    status = 409;
    message = 'Email already exists';
  } else if (error.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(error.errors).map((item) => item.message);
  } else if (error.name === 'CastError') {
    status = 400;
    message = 'Invalid request id';
  }
  if (status >= 500) message = 'Internal server error';
  return res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
}

module.exports = errorMiddleware;
