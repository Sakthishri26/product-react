const rateLimit = require("express-rate-limit");
const appError = require("../utils/appError");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, 
  handler: (req, res, next) =>
    next(new AppError("Too many attempts. Please try again in 15 minutes.", 429)),
});

module.exports = { loginLimiter };