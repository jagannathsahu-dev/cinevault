const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimit');
const { HttpError, wrap, ok } = require('../utils/http');
const v = require('../utils/validate');

// Cost factor 10 is the usual minimum recommended for bcrypt; higher is slower on free hosts.
const ROUNDS = 10;
// Compared against when an email doesn't exist, so "no such user" takes as long as
// "wrong password" and the response time doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', ROUNDS);

const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email, isAdmin: !!u.isAdmin });

// POST /api/auth/register  { name, email, password }
router.post(
  '/register',
  registerLimiter,
  wrap(async (req, res) => {
    const body = req.body || {};
    const name = v.text(body.name, { field: 'Name', min: 2, max: 60 });
    const email = v.email(body.email);
    const password = v.password(body.password);

    if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists.');

    const passwordHash = await bcrypt.hash(password, ROUNDS);
    let user;
    try {
      user = await User.create({ name, email, passwordHash });
    } catch (err) {
      // two sign-ups racing with the same email: the unique index catches the loser
      if (err.code === 11000) throw new HttpError(409, 'An account with this email already exists.');
      throw err;
    }
    ok(res, { token: signToken(user), user: publicUser(user) }, 201);
  })
);

// POST /api/auth/login  { email, password }
router.post(
  '/login',
  loginLimiter,
  wrap(async (req, res) => {
    const body = req.body || {};
    if (typeof body.email !== 'string' || typeof body.password !== 'string') {
      throw new HttpError(400, 'Email and password are required.');
    }
    const email = body.email.trim().toLowerCase();
    const password = body.password.slice(0, 128);

    const user = await User.findOne({ email }).select('+passwordHash');
    const matches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !matches) throw new HttpError(401, 'Incorrect email or password.');

    ok(res, { token: signToken(user), user: publicUser(user) });
  })
);

// GET /api/auth/me   (Authorization: Bearer <token>)
router.get('/me', requireAuth, (req, res) => ok(res, publicUser(req.user)));

module.exports = router;
