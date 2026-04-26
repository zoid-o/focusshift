// Authentication middleware
// Ensures user is logged in before accessing protected routes

module.exports = (req, res, next) => {

  // if no active session block access
  if (!req.session.userId) {

    // Store intended destination for redirect after login
    req.session.redirectTo = req.originalUrl;
    return res.redirect(`${res.basePath}/login`);
  }

  // User is authenticated, continues the request
  next();
};