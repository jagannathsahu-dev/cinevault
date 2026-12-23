const mongoose = require('mongoose');

const WatchlistItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    contentType: { type: String, enum: ['movie', 'series'], required: true },
    contentId: { type: Number, required: true }, // the title's catalog id (Title.cid)
  },
  { timestamps: true }
);

// A user can save a given title only once; this also makes "add" safe to repeat.
WatchlistItemSchema.index({ user: 1, contentType: 1, contentId: 1 }, { unique: true });

WatchlistItemSchema.set('toJSON', {
  transform(doc, ret) {
    return { contentType: ret.contentType, contentId: ret.contentId, addedAt: ret.createdAt };
  },
});

module.exports = mongoose.models.WatchlistItem || mongoose.model('WatchlistItem', WatchlistItemSchema);
