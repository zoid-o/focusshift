const { logError } = require("../utils/logger");

function errorHandler(err, req, res, next) {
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
