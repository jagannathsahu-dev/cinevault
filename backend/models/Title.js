const mongoose = require('mongoose');

// One collection for both movies and series. `cid` is the catalog id the frontend has
// always used (1, 2, 3 ... for movies, 101, 102 ... for series). It is exposed to the
// frontend as `id` (see toJSON below) so the API returns the same shape as the old
// hardcoded arrays in app.js.
const TitleSchema = new mongoose.Schema(
  {
    cid: { type: Number, required: true },
    type: { type: String, enum: ['movie', 'series'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    year: Number,
    rating: Number,
    genre: [String],
    genreLabel: String,
    duration: String,
    poster: String,
    backdrop: String,
    desc: String,
    cast: String,
    badge: { type: String, default: null },
    trending: { type: Boolean, default: false },
    topRated: { type: Boolean, default: false },
    video: String,              // movies only: path of the local video file
    seasons: Number,            // series only
    episodesPerSeason: Number,  // series only
  },
  { timestamps: true }
);

TitleSchema.index({ type: 1, cid: 1 }, { unique: true });

TitleSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret.cid;
    delete ret._id;
    delete ret.__v;
    delete ret.cid;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  },
});

module.exports = mongoose.models.Title || mongoose.model('Title', TitleSchema);
