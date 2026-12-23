// Usage: npm run make-admin -- you@example.com
// Makes an EXISTING account an admin. Run it yourself, on a machine that can reach the database.
// (Admin is deliberately not something that can be granted through the website or the API.)
const mongoose = require('mongoose');
const { config } = require('../config/env');
const User = require('../models/User');

(async () => {
  const email = String(process.argv[2] || '').trim().toLowerCase();
  if (!email) {
    console.error('Usage: npm run make-admin -- you@example.com');
    process.exit(1);
  }
  await mongoose.connect(config.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const user = await User.findOneAndUpdate({ email }, { isAdmin: true }, { new: true });
  console.log(user ? `${user.email} is now an admin.` : `No account found for ${email}. Register on the site first.`);
  await mongoose.disconnect();
  process.exit(user ? 0 : 1);
})().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
