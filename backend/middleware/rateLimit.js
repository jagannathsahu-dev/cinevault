const rateLimit = require('express-rate-limit');
const { config } = require('../config/env');

const make = (windowMs, max) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    // The automated tests make many requests from one address, so they skip limiting.
    skip: () => config.NODE_ENV === 'test',
    handler: (req, res) =>
      res.status(429).json({ success: false, message: 'Too many attempts. Please wait a few minutes and try again.' }),
  });

module.exports = {
  loginLimiter: make(15 * 60 * 1000, 10), // 10 login attempts / 15 min / IP
  registerLimiter: make(60 * 60 * 1000, 8), // 8 sign-ups / hour / IP
  generalLimiter: make(15 * 60 * 1000, 300), // everything else
};
