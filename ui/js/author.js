function authorCard(author) {
  const link = node('a', 'flex items-center gap-4 rounded-lg border border-[#e3ddd2] bg-white p-4 hover:border-[#8a6d3b]');
  link.href = `user.html?slug=${encodeURIComponent(author.slug)}`;
  if (author.photoUrl) {
    const photo = node('img', 'h-14 w-14 rounded-full object-cover');
    photo.src = `${apiOrigin}${author.photoUrl}`;
    photo.alt = author.name;
    link.append(photo);
  } else {
    link.append(node('span', 'flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#382110] font-serif text-xl font-semibold text-white', author.name[0]?.toUpperCase() || '?'));
  }

  const details = node('div', 'min-w-0');
  details.append(node('h2', 'font-serif text-lg font-semibold', author.name));
  details.append(node('p', 'mt-1 line-clamp-2 text-sm text-[#766e64]', author.bio || ''));
  link.append(details);
  return link;
}

async function renderAuthorPage() {
  const slug = new URLSearchParams(location.search).get('slug');
  const directory = qs('#author-directory');
  const profile = qs('#author-profile');
  const error = qs('#author-error');

  try {
    if (!slug) {
      const { data: authors } = await getJSON('/api/authors');
      qs('#author-list').replaceChildren(...authors.map(authorCard));
      if (!authors.length) {
        qs('#author-list').append(node('p', 'text-sm text-[#766e64]', 'No authors found.'));
      }
      return;
    }

    const { data: author } = await getJSON(`/api/authors/${encodeURIComponent(slug)}`);
    directory.classList.add('hidden');
    profile.classList.remove('hidden');
    qs('#author-name').textContent = author.name;
    qs('#author-slug').textContent = author.slug;
    qs('#author-breadcrumb-name').textContent = author.name;
    qs('#author-breadcrumb').classList.remove('hidden');
    qs('#author-bio').textContent = author.bio || '';
    document.title = `${author.name} | Goodreads`;

    const photo = qs('#author-photo');
    photo.classList.toggle('hidden', !author.photoUrl);
    if (author.photoUrl) {
      photo.src = `${apiOrigin}${author.photoUrl}`;
      photo.alt = author.name;
    }
    qs('#author-initial').classList.toggle('hidden', Boolean(author.photoUrl));
    qs('#author-initial').textContent = author.name[0]?.toUpperCase() || '?';

    const books = author.books.map((book) => bookCard({ ...book, authors: [author] }));
    if (!books.length) books.push(node('p', 'text-sm text-[#766e64]', 'No books are listed for this author.'));
    qs('#author-books').replaceChildren(...books);
  } catch (requestError) {
    directory.classList.add('hidden');
    error.textContent = requestError.message;
    error.classList.remove('hidden');
  }
}

renderAuthorPage();
