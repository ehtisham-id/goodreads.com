const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
    reviewerName: { type: String, required: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    date: { type: Date, default: Date.now },
    title: { type: String, default: '' },
    body: { type: String, default: '' },
    isVisible: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
