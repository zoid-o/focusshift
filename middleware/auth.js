const basePath = process.env.APP_BASE_PATH || "";

module.exports = (req, res, next) => {
  if (!req.session.userId) {
    // Store intended destination for redirect after login
    req.session.redirectTo = req.originalUrl;
    return res.redirect(`${res.basePath}/login`);
  }

  // User is authenticated, continues the request
  next();
};