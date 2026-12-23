// Reads and validates environment variables once, at startup.
// Failing loudly here is deliberate: a missing secret should stop the server,
// not silently fall back to something insecure.
require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

const list = (v) => String(v || '').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);

const config = {
  NODE_ENV,
  isProd,
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGO_URI: process.env.MONGO_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URLS: list(process.env.CLIENT_URL),
};

function validateConfig() {
  const problems = [];
  if (!config.MONGO_URI) problems.push('MONGO_URI is not set.');
  if (config.JWT_SECRET.length < 32) {
    problems.push('JWT_SECRET must be set to a random string of at least 32 characters.');
  }
  if (isProd && config.CLIENT_URLS.length === 0) {
    problems.push('CLIENT_URL must list your website address(es) in production, otherwise the browser will block every request.');
  }
  if (problems.length) {
    const msg = 'Server configuration problem:\n  - ' + problems.join('\n  - ') + '\nSee backend/.env.example.';
    throw new Error(msg);
  }
}

module.exports = { config, validateConfig };
