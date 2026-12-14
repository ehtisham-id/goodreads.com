const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: [String], default: [] },
    coverUrl: { type: String, required: true },
    authors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Author' }],
    genres: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Genre' }],
    tags: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0 },
    pages: { type: Number, default: 0 },
    format: { type: String, default: 'Paperback' },
    publisher: { type: String, default: '' },
    publishedAt: { type: Date },
    featured: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

bookSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('Book', bookSchema);
