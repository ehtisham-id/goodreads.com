async function renderHome() {
  const booksTarget = qs('#dynamic-books');
  const categoriesTarget = qs('#dynamic-categories');
  if (!booksTarget || !categoriesTarget) return;

  booksTarget.classList.add('hidden');
  categoriesTarget.classList.add('hidden');
  booksTarget.replaceChildren();
  categoriesTarget.replaceChildren();
  try {
    const { books, genres } = await getJSON('/api/home');
    booksTarget.classList.remove('hidden');
    categoriesTarget.classList.remove('hidden');
    booksTarget.replaceChildren(...books.slice(0, 8).map(bookCard));
    categoriesTarget.replaceChildren(...genres.map((genre) => {
      const link = node('a', 'rounded-full border border-[#d8d2c6] bg-white px-3 py-1.5 text-sm hover:bg-[#f4f1ea]', genre.name);
      link.href = `genres.html?genre=${encodeURIComponent(genre.slug)}`;
      return link;
    }));
  } catch (error) {
    showError(booksTarget, error);
  }
}

async function renderGenre() {
  const target = qs('#dynamic-book-grid');
  if (!target) return;

  const slug = new URLSearchParams(location.search).get('genre') || target.dataset.genre;
  target.classList.add('hidden');
  if (!slug) {
    showError(target, new Error('Choose a genre to see its books.'));
    return;
  }

  const sort = qs('#books-sort').value;
  target.replaceChildren();
  try {
    const [{ data: genres }, { data: books }] = await Promise.all([
      getJSON('/api/genres'),
      getJSON(`/api/books?genre=${encodeURIComponent(slug)}&sort=${encodeURIComponent(sort)}`)
    ]);
    const genre = genres.find((item) => item.slug === slug);
    if (!genre) {
      showError(target, new Error('This genre is not available.'));
      return;
    }

    target.classList.remove('hidden');
    document.querySelector('main h1').textContent = genre.name;
    qs('#genre-description').textContent = genre.description || '';
    qs('#books-heading').textContent = `${genre.name} books`;
    document.title = `${genre.name} Books | Goodreads`;
    if (!books.length) {
      target.replaceChildren(node('p', 'col-span-full py-8 text-sm text-[#766e64]', 'No published books are in this category yet.'));
      return;
    }
    target.replaceChildren(...books.map(bookCard));
  } catch (error) {
    showError(target, error);
  }
}

async function renderSearch() {
  const target = qs('#search-results');
  if (!target) return;

  const query = new URLSearchParams(location.search).get('q') || '';
  const input = qs('#search-query');
  if (input) input.value = query;
  target.classList.add('hidden');
  target.replaceChildren();
  try {
    const { data } = await getJSON(`/api/books?q=${encodeURIComponent(query)}`);
    target.classList.remove('hidden');
    target.replaceChildren(...data.map(bookCard));
    if (!data.length) target.append(node('p', 'col-span-full py-8 text-sm text-[#766e64]', 'No published books match your search.'));
  } catch (error) {
    showError(target, error);
  }
}

renderHome();
renderGenre();
renderSearch();
