const mongoose = require('mongoose');

const listSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    voterCount: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('List', listSchema);
