const Book = require('../models/Book');
const Genre = require('../models/Genre');
const List = require('../models/List');
const Review = require('../models/Review');
const Tag = require('../models/Tag');
const Author = require('../models/Author');

async function getHome(req, res) {
  const [books, genres] = await Promise.all([
    Book.find({ isVisible: { $ne: false } }).sort({ featured: -1, sortOrder: 1 }).limit(12)
      .populate({ path: 'authors', match: { isVisible: { $ne: false } }, select: 'name slug -_id' })
      .populate({ path: 'genres', match: { isVisible: { $ne: false } }, select: 'name slug -_id' }).lean(),
    Genre.find({ isVisible: { $ne: false } }).sort({ sortOrder: 1 }).lean()
  ]);
  res.json({ books, genres });
}

async function getBooks(req, res) {
  const filter = { isVisible: { $ne: false } };
  const query = String(req.query.q || '').trim();

  if (query) {
    const [bookIds, authorIds] = await Promise.all([
      Book.find({ $text: { $search: query }, isVisible: { $ne: false } }).distinct('_id'),
      Author.find({ $text: { $search: query }, isVisible: { $ne: false } }).distinct('_id')
    ]);
    const authorBookIds = await Book.find({
      authors: { $in: authorIds },
      isVisible: { $ne: false }
    }).distinct('_id');
    filter._id = { $in: [...bookIds, ...authorBookIds] };
  }

  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.genre) {
    const genre = await Genre.findOne({
      slug: String(req.query.genre),
      isVisible: { $ne: false }
    }).select('_id').lean();
    if (!genre) return res.json({ data: [] });
    filter.genres = genre._id;
  }

  const sort = req.query.sort === 'rating'
    ? { rating: -1, ratingsCount: -1 }
    : req.query.sort === 'newest'
      ? { publishedAt: -1 }
      : { sortOrder: 1, title: 1 };
  const data = await Book.find(filter).sort(sort).limit(50)
    .populate({ path: 'authors', match: { isVisible: { $ne: false } }, select: 'name slug -_id' })
    .populate({ path: 'genres', match: { isVisible: { $ne: false } }, select: 'name slug -_id' }).lean();
  res.json({ data });
}

async function getBook(req, res) {
  const book = await Book.findOne({ slug: req.params.slug, isVisible: { $ne: false } })
    .populate({ path: 'authors', match: { isVisible: { $ne: false } }, select: 'name slug bio photoUrl -_id' })
    .populate({ path: 'genres', match: { isVisible: { $ne: false } }, select: 'name slug -_id' })
    .lean();
  if (!book) return res.status(404).json({ error: 'Book not found.' });

  const reviews = await Review.find({
    book: book._id,
    isVisible: { $ne: false }
  }).sort({ date: -1 }).limit(50).lean();
  res.json({ data: { ...book, reviews } });
}

async function getGenres(req, res) {
  const data = await Genre.find({ isVisible: { $ne: false } }).sort({ sortOrder: 1, name: 1 }).lean();
  res.json({ data });
}

async function getAuthors(req, res) {
  const data = await Author.find({ isVisible: { $ne: false } })
    .select('name slug bio photoUrl -_id')
    .sort({ name: 1 })
    .lean();
  res.json({ data });
}

async function getAuthor(req, res) {
  const author = await Author.findOne({ slug: req.params.slug, isVisible: { $ne: false } })
    .select('name slug bio photoUrl')
    .lean();
  if (!author) return res.status(404).json({ error: 'Author not found.' });

  const books = await Book.find({ authors: author._id, isVisible: { $ne: false } })
    .select('title slug coverUrl rating ratingsCount -_id')
    .sort({ sortOrder: 1, title: 1 })
    .lean();
  const { _id, ...profile } = author;
  res.json({ data: { ...profile, books } });
}

async function getLists(req, res) {
  const data = await List.find({ isVisible: { $ne: false } }).sort({ sortOrder: 1, title: 1 })
    .populate({ path: 'books', match: { isVisible: { $ne: false } }, populate: { path: 'authors', select: 'name slug -_id' } }).lean();
  res.json({ data });
}

async function getTags(req, res) {
  const data = await Tag.find({ isVisible: { $ne: false } }).sort({ sortOrder: 1, name: 1 }).lean();
  res.json({ data });
}

async function createReview(req, res) {
  const book = await Book.findOne({ slug: req.params.slug, isVisible: { $ne: false } }).select('_id');
  if (!book) return res.status(404).json({ error: 'Book not found.' });

  const { reviewerName, rating, title = '', body } = req.body || {};
  const name = typeof reviewerName === 'string' ? reviewerName.trim() : '';
  const reviewTitle = typeof title === 'string' ? title.trim() : '';
  const reviewBody = typeof body === 'string' ? body.trim() : '';
  const stars = Number(rating);
  if (!name || !reviewBody || !Number.isInteger(stars) || stars < 1 || stars > 5) {
    return res.status(400).json({ error: 'Name, review text, and a 1–5 star rating are required.' });
  }

  const data = await Review.create({
    book: book._id,
    reviewerName: name,
    rating: stars,
    title: reviewTitle,
    body: reviewBody,
    isVisible: false
  });
  res.status(201).json({ data, message: 'Your review was submitted for administrator approval.' });
}

module.exports = { getHome, getBooks, getBook, getGenres, getAuthors, getAuthor, getLists, getTags, createReview };
