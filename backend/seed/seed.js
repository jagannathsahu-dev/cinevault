// Usage: npm run seed      (fills the database with the catalog from seed/catalog.json)
const mongoose = require('mongoose');
const { config } = require('../config/env');
const { seedCatalog } = require('./seedCatalog');

(async () => {
  if (!config.MONGO_URI) {
    console.error('MONGO_URI is not set. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }
  await mongoose.connect(config.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const counts = await seedCatalog();
  console.log(`Seeded ${counts.movies} movies and ${counts.series} series.`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
