const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { config } = require('../config/env');

const unauthorized = (res, message) => res.status(401).json({ success: false, message });

function signToken(user) {
  return jwt.sign({ sub: String(user._id) }, config.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: config.JWT_EXPIRES_IN,
  });
}

// Verifies the token AND loads the user from the database on every request, so a deleted
// account or a removed admin flag takes effect immediately, not when the token expires.
async function requireAuth(req, res, next) {
  try {
    const match = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!match) return unauthorized(res, 'Please sign in.');

    let payload;
    try {
      payload = jwt.verify(match[1], config.JWT_SECRET, { algorithms: ['HS256'] });
    } catch (err) {
      return unauthorized(res, 'Your session has expired. Please sign in again.');
    }

    const user = typeof payload.sub === 'string' ? await User.findById(payload.sub).catch(() => null) : null;
    if (!user) return unauthorized(res, 'Your session has expired. Please sign in again.');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (!req.user.isAdmin) return res.status(403).json({ success: false, message: 'Admin access required.' });
    next();
  });
}

module.exports = { signToken, requireAuth, requireAdmin };
