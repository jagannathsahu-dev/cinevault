// Builds the Express app. Kept separate from server.js so the tests can start it directly.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { config } = require('./config/env');
const { generalLimiter } = require('./middleware/rateLimit');

function isAllowedOrigin(origin) {
  if (config.CLIENT_URLS.includes(origin)) return true;
  // For local development only: allow localhost, and "null" (the origin a page opened by
  // double-clicking index.html sends). Never allowed in production.
  if (!config.isProd) {
    return origin === 'null' || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  }
  return false;
}

function createApp() {
  const app = express();
  app.set('trust proxy', 1); // behind Render/Railway's proxy, so rate limits see the real client IP

  app.use(
    helmet({
      // The frontend lives on a different domain than this API, so responses must be readable cross-origin.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || isAllowedOrigin(origin)), // no Origin = curl/server calls
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    })
  );
  app.use(express.json({ limit: '20kb' }));
  app.use('/api', generalLimiter);

  app.get('/api/health', (req, res) =>
    res.json({ success: true, data: { status: 'ok', database: mongoose.connection.readyState === 1 } })
  );
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api', require('./routes/catalog'));
  app.use('/api/watchlist', require('./routes/watchlist'));
  app.use('/api/requests', require('./routes/requests'));

  app.use((req, res) => res.status(404).json({ success: false, message: 'Not found.' }));

  // Central error handler: one place decides what the client sees.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ success: false, message: 'Request is too large.' });
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid data.' });
    }
    const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err); // details stay in the server log, not in the response
    res.status(status).json({ success: false, message: status === 500 ? 'Something went wrong on the server.' : err.message });
  });

  return app;
}

module.exports = { createApp };
