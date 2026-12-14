window.adminResources = {
  books: {
    label: 'Books',
    name: ['title', 'text'],
    detail: ['slug', 'text'],
    imageField: 'coverUrl',
    fields: [
      ['title', 'Title', 'text'],
      ['imageUpload', 'Upload cover image', 'file'],
      ['authors', 'Authors', 'multi-select', 'authors', true],
      ['genres', 'Genres', 'multi-select', 'genres'],
      ['description', 'Description (one paragraph per line)', 'lines'],
      ['tags', 'Tags (comma separated)', 'array'],
      ['rating', 'Rating', 'number'],
      ['ratingsCount', 'Ratings count', 'number'],
      ['pages', 'Pages', 'number'],
      ['format', 'Format', 'text'],
      ['publisher', 'Publisher', 'text'],
      ['publishedAt', 'Published date', 'date'],
      ['sortOrder', 'Display order', 'number'],
      ['featured', 'Featured', 'checkbox'],
      ['isVisible', 'Published / visible', 'checkbox']
    ]
  },
  authors: {
    label: 'Authors',
    name: ['name', 'text'],
    detail: ['slug', 'text'],
    imageField: 'photoUrl',
    fields: [
      ['name', 'Name', 'text'],
      ['photoUrl', 'Photo URL', 'text'],
      ['imageUpload', 'Upload author photo', 'file'],
      ['bio', 'Biography', 'textarea'],
      ['isVisible', 'Published / visible', 'checkbox']
    ]
  },
  genres: {
    label: 'Categories / genres',
    name: ['name', 'text'],
    detail: ['slug', 'text'],
    fields: [
      ['name', 'Name', 'text'],
      ['description', 'Description', 'textarea'],
      ['sortOrder', 'Display order', 'number'],
      ['isVisible', 'Published / visible', 'checkbox']
    ]
  },
  reviews: {
    label: 'Reviews & comments',
    name: ['reviewerName', 'text'],
    detail: ['title', 'text'],
    fields: [
      ['book', 'Book', 'select', 'books'],
      ['reviewerName', 'Reviewer name', 'text'],
      ['rating', 'Rating (1–5)', 'number'],
      ['date', 'Review date', 'date'],
      ['title', 'Review title', 'text'],
      ['body', 'Review / comment', 'textarea'],
      ['isVisible', 'Approved / published', 'checkbox']
    ]
  },
  lists: {
    label: 'Lists',
    name: ['title', 'text'],
    detail: ['slug', 'text'],
    fields: [
      ['title', 'Title', 'text'],
      ['description', 'Description', 'textarea'],
      ['voterCount', 'Voter count', 'number'],
      ['sortOrder', 'Display order', 'number'],
      ['books', 'Books', 'multi-select', 'books'],
      ['isVisible', 'Published / visible', 'checkbox']
    ]
  },
  tags: {
    label: 'Tags',
    name: ['name', 'text'],
    detail: ['slug', 'text'],
    fields: [
      ['name', 'Name', 'text'],
      ['count', 'Count', 'number'],
      ['sortOrder', 'Display order', 'number'],
      ['isVisible', 'Published / visible', 'checkbox']
    ]
  }
};
