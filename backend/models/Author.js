const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    bio: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    isVisible: { type: Boolean, default: true }
  },
  { timestamps: true }
);

authorSchema.index({ name: 'text' });

module.exports = mongoose.model('Author', authorSchema);
