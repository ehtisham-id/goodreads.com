const express = require('express');
const api = require('../controllers/api.controller');
const adminRoutes = require('./admin.routes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.get('/home', api.getHome);
router.get('/authors', api.getAuthors);
router.get('/authors/:slug', api.getAuthor);
router.get('/books', api.getBooks);
router.get('/books/:slug', api.getBook);
router.post('/books/:slug/reviews', api.createReview);
router.get('/genres', api.getGenres);
router.get('/lists', api.getLists);
router.get('/tags', api.getTags);
router.use('/admin', adminRoutes);

module.exports = router;
