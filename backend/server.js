const mongoose = require('mongoose');
const { config, validateConfig } = require('./config/env');

try {
  validateConfig();
} catch (err) {
  console.error('\n' + err.message + '\n');
  process.exit(1);
}

const { createApp } = require('./app');

mongoose.set('strictQuery', true);
mongoose
  .connect(config.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
  .then(async () => {
    // Make sure the unique indexes exist before accepting traffic.
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
    const server = createApp().listen(config.PORT, () => {
      console.log(`CineVault API running on port ${config.PORT} (${config.NODE_ENV})`);
    });
    const shutdown = () => server.close(() => mongoose.disconnect().then(() => process.exit(0)));
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  })
  .catch((err) => {
    // err.message can mention the host but never includes the password.
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
