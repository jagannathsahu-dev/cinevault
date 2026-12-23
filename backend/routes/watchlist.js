const router = require('express').Router();
const WatchlistItem = require('../models/WatchlistItem');
const Title = require('../models/Title');
const { requireAuth } = require('../middleware/auth');
const { HttpError, wrap, ok } = require('../utils/http');
const v = require('../utils/validate');

const TYPES = ['movie', 'series'];
const MAX_ITEMS = 500;

router.use(requireAuth);

// GET /api/watchlist -> [{ contentType, contentId, addedAt }]
router.get(
  '/',
  wrap(async (req, res) => {
    ok(res, await WatchlistItem.find({ user: req.user._id }).sort({ createdAt: -1 }));
  })
);

// POST /api/watchlist  { contentType, contentId }   (safe to repeat - it never duplicates)
router.post(
  '/',
  wrap(async (req, res) => {
    const body = req.body || {};
    const contentType = v.oneOf(body.contentType, TYPES, { field: 'contentType' });
    const contentId = v.intInRange(body.contentId, { field: 'contentId', min: 1, max: 1000000 });

    if (!(await Title.exists({ type: contentType, cid: contentId }))) throw new HttpError(404, 'That title does not exist.');

    const filter = { user: req.user._id, contentType, contentId };
    if (!(await WatchlistItem.exists(filter)) && (await WatchlistItem.countDocuments({ user: req.user._id })) >= MAX_ITEMS) {
      throw new HttpError(400, `Your watchlist is full (${MAX_ITEMS} titles).`);
    }
    try {
      await WatchlistItem.findOneAndUpdate(filter, { $setOnInsert: filter }, { upsert: true, new: true });
    } catch (err) {
      if (err.code !== 11000) throw err; // a parallel request already saved it - that's fine
    }
    ok(res, { contentType, contentId }, 201);
  })
);

// DELETE /api/watchlist/:contentType/:contentId
router.delete(
  '/:contentType/:contentId',
  wrap(async (req, res) => {
    const contentType = v.oneOf(req.params.contentType, TYPES, { field: 'contentType' });
    const contentId = v.intInRange(req.params.contentId, { field: 'contentId', min: 1, max: 1000000 });
    const result = await WatchlistItem.deleteOne({ user: req.user._id, contentType, contentId });
    ok(res, { removed: result.deletedCount > 0 });
  })
);

module.exports = router;
