const { logError } = require("../utils/logger");

// Global error handling middleware
// Catches all errors passed via next(err) across the application
function errorHandler(err, req, res, next) {

  // If response already started, delegate to default Express handler
  if (res.headerSent) {
    return next(err);
  }

  // Always log full error
  logError(err, req);

  // Default safe values
  const status = err.status || 500;

  // Send a public message or falls back to generic message
  const message =
    err.publicMessage ||
    "Something went wrong. Please try again later.";

  res.status(status).render("error", { message });
}

module.exports = errorHandler;