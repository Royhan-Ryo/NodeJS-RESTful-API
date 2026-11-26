const rateLimit = require("express-rate-limit");

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

exports.apiLimiter = make(
  15 * 60 * 1000,
  300,
  "Too many requests, try again later",
);
exports.authLimiter = make(
  15 * 60 * 1000,
  10,
  "Too many login attempts, try again later",
);
