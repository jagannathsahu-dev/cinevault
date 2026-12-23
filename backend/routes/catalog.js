const router = require('express').Router();
const Title = require('../models/Title');
const { wrap, ok } = require('../utils/http');

const list = (type) =>
  wrap(async (req, res) => {
    const items = await Title.find({ type }).sort({ cid: 1 });
    res.set('Cache-Control', 'public, max-age=60');
    ok(res, items);
  });

// GET /api/movies, GET /api/series  (public - no login needed)
router.get('/movies', list('movie'));
router.get('/series', list('series'));

module.exports = router;
