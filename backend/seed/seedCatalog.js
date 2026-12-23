const path = require('path');
const Title = require('../models/Title');

// Loads seed/catalog.json into the database. Safe to run again: it updates by (type, id).
async function seedCatalog() {
  const { movies, series } = require(path.join(__dirname, 'catalog.json'));
  const ops = [...movies, ...series].map(({ id, ...fields }) => ({
    updateOne: { filter: { type: fields.type, cid: id }, update: { $set: { ...fields, cid: id } }, upsert: true },
  }));
  await Title.init();
  await Title.bulkWrite(ops);
  return { movies: movies.length, series: series.length };
}

module.exports = { seedCatalog };
