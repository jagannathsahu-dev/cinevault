const router = require('express').Router();
const mongoose = require('mongoose');
const ContentRequest = require('../models/ContentRequest');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { HttpError, wrap, ok } = require('../utils/http');
const v = require('../utils/validate');

const MAX_PER_USER = 50;
const IMDB_RE = /^tt\d{6,10}$/;

const objectId = (id) => {
  if (typeof id !== 'string' || !mongoose.isValidObjectId(id) || String(id).length !== 24) {
    throw new HttpError(404, 'Request not found.');
  }
  return id;
};

// ---------- Admin (must be defined before the "/:id" routes) ----------

// GET /api/requests/admin/all?status=pending
router.get(
  '/admin/all',
  requireAdmin,
  wrap(async (req, res) => {
    const filter = {};
    if (req.query.status !== undefined) {
      filter.status = v.oneOf(req.query.status, ['pending', 'processing', 'done', 'rejected'], { field: 'status' });
    }
    const items = await ContentRequest.find(filter).sort({ createdAt: -1 }).limit(200).populate('user', 'name email');
    ok(
      res,
      items.map((r) => ({ ...r.toJSON(), requestedBy: r.user ? { name: r.user.name, email: r.user.email } : null }))
    );
  })
);

// PATCH /api/requests/admin/:id  { status, adminNote? }
router.patch(
  '/admin/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const body = req.body || {};
    const status = v.oneOf(body.status, ['pending', 'processing', 'done', 'rejected'], { field: 'status' });
    const adminNote = v.text(body.adminNote, { field: 'adminNote', max: 300, optional: true });
    const doc = await ContentRequest.findByIdAndUpdate(objectId(req.params.id), { status, adminNote }, { new: true });
    if (!doc) throw new HttpError(404, 'Request not found.');
    ok(res, doc);
  })
);

// ---------- Signed-in users: their own requests ----------

router.use(requireAuth);

// GET /api/requests
router.get(
  '/',
  wrap(async (req, res) => {
    ok(res, await ContentRequest.find({ user: req.user._id }).sort({ createdAt: -1 }));
  })
);

// POST /api/requests
router.post(
  '/',
  wrap(async (req, res) => {
    const b = req.body || {};
    const title = v.text(b.title, { field: 'Title', min: 1, max: 120 });
    const data = {
      user: req.user._id,
      title,
      titleKey: title.toLowerCase(),
      type: v.oneOf(b.type, ['movie', 'series'], { field: 'Type' }),
      year: v.intInRange(b.year, { field: 'Year', min: 1888, max: 2100, optional: true }),
      quality: v.oneOf(b.quality, ['480p', '720p', '1080p', '4K'], { field: 'Quality', fallback: '720p' }),
      priority: v.oneOf(b.priority, ['low', 'normal', 'high'], { field: 'Priority', fallback: 'normal' }),
      notes: v.text(b.notes, { field: 'Notes', max: 500, optional: true }),
      imdbId: null,
    };
    const imdb = v.text(b.imdbId, { field: 'IMDb ID', max: 12, optional: true });
    if (imdb) {
      if (!IMDB_RE.test(imdb)) throw new HttpError(400, 'IMDb ID should look like tt1234567.');
      data.imdbId = imdb;
    }

    if ((await ContentRequest.countDocuments({ user: req.user._id })) >= MAX_PER_USER) {
      throw new HttpError(400, `You can have at most ${MAX_PER_USER} requests. Remove some first.`);
    }
    try {
      const doc = await ContentRequest.create(data);
      ok(res, doc, 201);
    } catch (err) {
      if (err.code === 11000) throw new HttpError(409, `"${title}" is already in your requests.`);
      throw err;
    }
  })
);

// DELETE /api/requests  (remove all of my requests)
router.delete(
  '/',
  wrap(async (req, res) => {
    const result = await ContentRequest.deleteMany({ user: req.user._id });
    ok(res, { removed: result.deletedCount });
  })
);

// DELETE /api/requests/:id  (only your own)
router.delete(
  '/:id',
  wrap(async (req, res) => {
    const result = await ContentRequest.deleteOne({ _id: objectId(req.params.id), user: req.user._id });
    if (!result.deletedCount) throw new HttpError(404, 'Request not found.');
    ok(res, { removed: true });
  })
);

module.exports = router;
