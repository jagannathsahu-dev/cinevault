const mongoose = require('mongoose');

const ContentRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    // lower-cased title, used only to stop one user requesting the same title twice
    titleKey: { type: String, required: true },
    type: { type: String, enum: ['movie', 'series'], required: true },
    year: { type: Number, default: null },
    imdbId: { type: String, default: null },
    quality: { type: String, enum: ['480p', '720p', '1080p', '4K'], default: '720p' },
    priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
    notes: { type: String, default: null, maxlength: 500 },
    status: { type: String, enum: ['pending', 'processing', 'done', 'rejected'], default: 'pending' },
    adminNote: { type: String, default: null, maxlength: 300 },
  },
  { timestamps: true }
);

ContentRequestSchema.index({ user: 1, titleKey: 1 }, { unique: true });
ContentRequestSchema.index({ status: 1, createdAt: -1 });

ContentRequestSchema.set('toJSON', {
  transform(doc, ret) {
    return {
      id: String(ret._id),
      title: ret.title,
      type: ret.type,
      year: ret.year,
      imdbId: ret.imdbId,
      quality: ret.quality,
      priority: ret.priority,
      notes: ret.notes,
      status: ret.status,
      adminNote: ret.adminNote,
      submittedAt: ret.createdAt,
    };
  },
});

module.exports = mongoose.models.ContentRequest || mongoose.model('ContentRequest', ContentRequestSchema);
