const express = require('express');
const multer = require('multer');
const path = require('path');
const { randomUUID } = require('crypto');
const admin = require('../controllers/admin.controller');
const requireAdmin = require('../middleware/adminAuth');

const router = express.Router();
const imageTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp'
};
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'public', 'uploads'),
    filename: (req, file, done) => done(null, `${randomUUID()}${imageTypes[file.mimetype]}`)
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, done) => {
    if (!imageTypes[file.mimetype]) return done(new Error('Choose a JPG, PNG, GIF, or WebP image.'));
    done(null, true);
  }
});

router.use(requireAdmin);
router.get('/lookups', admin.getLookups);
router.post('/upload', (req, res) => {
  upload.single('image')(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.message });
    if (!req.file) return res.status(400).json({ error: 'Choose an image to upload.' });
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});
router.get('/:resource', admin.listContent);
router.post('/:resource', admin.createContent);
router.patch('/:resource/:id', admin.updateContent);
router.delete('/:resource/:id', admin.deleteContent);

module.exports = router;
