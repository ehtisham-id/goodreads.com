function reviewCard(review) {
  const article = node('article', 'border-b border-[#e3ddd2] pb-5');
  const header = node('div', 'flex items-center gap-3');
  const initial = node('span', 'flex h-10 w-10 items-center justify-center rounded-full bg-[#e8e0d5] text-sm font-bold text-[#382110]', review.reviewerName[0].toUpperCase());
  const person = node('div');
  person.append(node('p', 'text-sm font-semibold', review.reviewerName));
  person.append(node('p', 'text-xs text-[#8a8175]', `Rated ${review.rating} out of 5 · ${new Date(review.date).toLocaleDateString()}`));
  header.append(initial, person);
  article.append(header);
  if (review.title) article.append(node('h3', 'mt-3 font-serif text-lg font-semibold', review.title));
  article.append(node('p', 'mt-2 whitespace-pre-wrap text-sm leading-6 text-[#51483f]', review.body));
  return article;
}

function showBook(book) {
  qs('#book-title').textContent = book.title;
  qs('#book-breadcrumb-title').textContent = book.title;
  document.title = `${book.title} | Goodreads`;

  const cover = qs('#book-cover');
  cover.src = `${apiOrigin}${book.coverUrl}`;
  const authors = (book.authors || []).filter(Boolean);
  const authorNames = authors.map((author) => author.name).join(', ');
  cover.alt = `${book.title}${authorNames ? ` by ${authorNames}` : ''}`;
  const authorLinks = authors.flatMap((author, index) => {
    const parts = [];
    if (index) parts.push(document.createTextNode(', '));
    const link = node('a', 'hover:underline', author.name);
    link.href = `user.html?slug=${encodeURIComponent(author.slug)}`;
    parts.push(link);
    return parts;
  });
  qs('#book-author').replaceChildren(...(authorLinks.length ? authorLinks : [document.createTextNode('Unknown author')]));
  qs('#book-ratings-count').textContent = Number(book.ratingsCount || 0).toLocaleString();
  const rating = Number(book.rating || 0);
  qs('#book-rating').textContent = rating.toFixed(2);
  qs('#book-rating-stars').textContent = '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  qs('#book-rating-stars').setAttribute('aria-label', `${rating.toFixed(2)} out of 5 stars`);
  qs('#book-review-count').textContent = String(book.reviews.length);
  qs('#book-edition').textContent = [book.pages ? `${book.pages} pages` : '', book.format].filter(Boolean).join(', ');
  qs('#book-published').textContent = book.publishedAt ? new Date(book.publishedAt).toLocaleDateString() : '';
  qs('#book-publisher').textContent = book.publisher || '';

  qs('#book-description').replaceChildren(...book.description.map((paragraph) =>
    node('p', 'leading-7 text-[#51483f]', paragraph)
  ));
  qs('#book-genres').replaceChildren(...book.genres.map((genre) => {
    const link = node('a', 'rounded-full border border-[#d8d2c6] bg-white px-3 py-1.5 text-sm hover:bg-[#f4f1ea]', genre.name);
    link.href = `genres.html?genre=${encodeURIComponent(genre.slug)}`;
    return link;
  }));
  qs('#book-tags').replaceChildren(...book.tags.map((tag) => {
    const link = node('a', 'rounded-full border border-[#d8d2c6] bg-white px-3 py-1.5 text-sm hover:bg-[#f4f1ea]', tag);
    link.href = `search.html?q=${encodeURIComponent(tag)}`;
    return link;
  }));

  qs('#book-authors').replaceChildren(...authors.map((author) => {
    const card = node('article', 'flex items-start gap-4 rounded-lg bg-white p-4');
    if (author.photoUrl) {
      const photo = node('img', 'h-14 w-14 rounded-full object-cover');
      photo.src = `${apiOrigin}${author.photoUrl}`;
      photo.alt = author.name;
      card.append(photo);
    } else {
      card.append(node('span', 'flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#382110] font-serif text-xl font-semibold text-white', author.name[0]?.toUpperCase() || '?'));
    }

    const details = node('div', 'min-w-0');
    const link = node('a', 'font-serif text-lg font-semibold hover:underline', author.name);
    link.href = `user.html?slug=${encodeURIComponent(author.slug)}`;
    details.append(link, node('p', 'mt-2 text-sm leading-6 text-[#51483f]', author.bio || ''));
    card.append(details);
    return card;
  }));

  const reviewList = qs('#review-list');
  reviewList.replaceChildren(...book.reviews.map(reviewCard));
  if (!book.reviews.length) reviewList.append(node('p', 'text-sm text-[#766e64]', 'No approved reviews yet.'));
  qs('#book-content').classList.remove('hidden');
}

async function renderBook() {
  const slug = new URLSearchParams(location.search).get('slug');
  const errorTarget = qs('#book-error');
  if (!slug) {
    errorTarget.textContent = 'Choose a book to view its details.';
    errorTarget.classList.remove('hidden');
    return;
  }

  try {
    const { data: book } = await getJSON(`/api/books/${encodeURIComponent(slug)}`);
    showBook(book);
    const form = qs('#review-form');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = qs('#review-message');
      message.textContent = '';
      try {
        const values = Object.fromEntries(new FormData(form));
        const result = await getJSON(`/api/books/${encodeURIComponent(slug)}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values)
        });
        form.reset();
        message.textContent = result.message;
      } catch (error) {
        message.textContent = error.message;
      }
    });
  } catch (error) {
    errorTarget.textContent = error.message;
    errorTarget.classList.remove('hidden');
  }
}

renderBook();
