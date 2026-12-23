const { HttpError } = require('./http');

const bad = (msg) => new HttpError(400, msg);

// Every check rejects non-strings first. That is what stops NoSQL-injection tricks like
// {"email": {"$ne": null}} - an object never gets as far as a database query.
function text(value, { field, min = 1, max, optional = false }) {
  if (value === undefined || value === null || value === '') {
    if (optional) return null;
    throw bad(`${field} is required.`);
  }
  if (typeof value !== 'string') throw bad(`${field} must be text.`);
  const v = value.trim();
  if (v.length < min) throw bad(`${field} must be at least ${min} characters.`);
  if (v.length > max) throw bad(`${field} must be at most ${max} characters.`);
  return v;
}

function oneOf(value, allowed, { field, fallback }) {
  if (value === undefined || value === null || value === '') {
    if (fallback !== undefined) return fallback;
    throw bad(`${field} is required.`);
  }
  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw bad(`${field} must be one of: ${allowed.join(', ')}.`);
  }
  return value;
}

function intInRange(value, { field, min, max, optional = false }) {
  if (value === undefined || value === null || value === '') {
    if (optional) return null;
    throw bad(`${field} is required.`);
  }
  const n = typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) throw bad(`${field} must be a whole number between ${min} and ${max}.`);
  return n;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function email(value) {
  const v = text(value, { field: 'Email', min: 5, max: 254 }).toLowerCase();
  if (!EMAIL_RE.test(v)) throw bad('Please enter a valid email address.');
  return v;
}

// bcrypt only uses the first 72 bytes of a password, so cap it rather than silently truncate.
function password(value) {
  if (typeof value !== 'string') throw bad('Password is required.');
  if (value.length < 8) throw bad('Password must be at least 8 characters.');
  if (Buffer.byteLength(value, 'utf8') > 72) throw bad('Password must be at most 72 characters.');
  return value;
}

module.exports = { text, oneOf, intInRange, email, password };
