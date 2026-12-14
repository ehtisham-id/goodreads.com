const mongoose = require('mongoose');
const Author = require('../models/Author');
const Book = require('../models/Book');
const Genre = require('../models/Genre');
const List = require('../models/List');
const Review = require('../models/Review');
const Tag = require('../models/Tag');
const slugify = require('slugify');

const resources = {
  authors: { model: Author, slugFrom: 'name', fields: ['name', 'bio', 'photoUrl', 'isVisible'] },
  books: { model: Book, slugFrom: 'title', fields: ['title', 'description', 'coverUrl', 'authors', 'genres', 'tags', 'rating', 'ratingsCount', 'pages', 'format', 'publisher', 'publishedAt', 'featured', 'sortOrder', 'isVisible'] },
  genres: { model: Genre, slugFrom: 'name', fields: ['name', 'description', 'sortOrder', 'isVisible'] },
  lists: { model: List, slugFrom: 'title', fields: ['title', 'description', 'voterCount', 'sortOrder', 'books', 'isVisible'] },
  reviews: { model: Review, fields: ['book', 'reviewerName', 'rating', 'date', 'title', 'body', 'isVisible'] },
  tags: { model: Tag, slugFrom: 'name', fields: ['name', 'count', 'sortOrder', 'isVisible'] }
};

async function getLookups(req, res) {
  const [authors, genres, books] = await Promise.all([
    Author.find().select('name slug -_id').sort({ name: 1 }).lean(),
    Genre.find().select('name slug -_id').sort({ name: 1 }).lean(),
    Book.find().select('title slug -_id').sort({ title: 1 }).lean()
  ]);
  res.json({ authors, genres, books });
}

function getResource(name) {
  const resource = resources[name];
  if (!resource) return null;
  return resource;
}

function getInput(req) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return null;
  }
  return req.body;
}

function pickFields(fields, input) {
  return Object.fromEntries(
    fields.filter((field) => Object.hasOwn(input, field)).map((field) => [field, input[field]])
  );
}

function pickAndSlug(resource, input) {
  const fields = pickFields(resource.fields, input);
  if (resource.slugFrom && fields[resource.slugFrom]) {
    fields.slug = slugify(fields[resource.slugFrom], { lower: true, strict: true });
  }
  return fields;
}

async function resolveReferences(resourceName, fields, requireAuthors = false) {
  const references = {
    books: { authors: [Author, true], genres: [Genre, true] },
    reviews: { book: [Book, false] },
    lists: { books: [Book, true] }
  }[resourceName];

  if (!references) return { fields };

  for (const [field, [Model, multiple]] of Object.entries(references)) {
    if (!Object.hasOwn(fields, field)) continue;

    const slugs = multiple ? fields[field] : [fields[field]];
    if (!Array.isArray(slugs) || slugs.some((slug) => typeof slug !== 'string' || !slug)) {
      return { error: `Select valid ${field} from the available options.` };
    }

    const records = await Promise.all(slugs.map((slug) =>
      Model.findOne({ slug }).select('_id').lean()
    ));
    if (records.some((record) => !record)) {
      return { error: `One or more selected ${field} could not be found.` };
    }

    fields[field] = multiple ? records.map((record) => record._id) : records[0]._id;
  }

  if (resourceName === 'books' && Object.hasOwn(fields, 'authors') && !fields.authors.length) {
    return { error: 'Select at least one author.' };
  }
  if (resourceName === 'books' && requireAuthors && !fields.authors) return { error: 'Select at least one author.' };
  return { fields };
}

async function listContent(req, res) {
  const resource = getResource(req.params.resource);
  if (!resource) return res.status(404).json({ error: 'Unknown content type.' });
  let query = resource.model.find().sort({ updatedAt: -1 }).limit(500);
  if (req.params.resource === 'books') query = query.populate('authors', 'name slug -_id').populate('genres', 'name slug -_id');
  if (req.params.resource === 'reviews') query = query.populate('book', 'title slug');
  if (req.params.resource === 'lists') query = query.populate('books', 'title slug');
  const data = await query.lean();
  res.json({ data });
}

async function createContent(req, res) {
  const resource = getResource(req.params.resource);
  if (!resource) return res.status(404).json({ error: 'Unknown content type.' });
  const input = getInput(req);
  if (!input) return res.status(400).json({ error: 'Request body must be a JSON object.' });
  const fields = pickAndSlug(resource, input);
  if (req.params.resource === 'books' && !fields.coverUrl) {
    return res.status(400).json({ error: 'Upload a cover image before creating a book.' });
  }
  const result = await resolveReferences(req.params.resource, fields, true);
  if (result.error) return res.status(400).json({ error: result.error });
  const data = await resource.model.create(result.fields);
  res.status(201).json({ data });
}

async function updateContent(req, res) {
  const resource = getResource(req.params.resource);
  if (!resource) return res.status(404).json({ error: 'Unknown content type.' });
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid content id.' });

  const data = await resource.model.findById(req.params.id);
  if (!data) return res.status(404).json({ error: 'Content not found.' });
  const input = getInput(req);
  if (!input) return res.status(400).json({ error: 'Request body must be a JSON object.' });

  const result = await resolveReferences(req.params.resource, pickAndSlug(resource, input));
  if (result.error) return res.status(400).json({ error: result.error });
  Object.assign(data, result.fields);
  await data.save();
  res.json({ data });
}

async function deleteContent(req, res) {
  const resource = getResource(req.params.resource);
  if (!resource) return res.status(404).json({ error: 'Unknown content type.' });
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid content id.' });

  const deleted = await resource.model.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Content not found.' });
  if (req.params.resource === 'books') await Review.deleteMany({ book: deleted._id });
  res.json({ message: 'Content deleted.' });
}

module.exports = { getLookups, listContent, createContent, updateContent, deleteContent };
