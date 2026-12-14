const qs = (selector) => document.querySelector(selector);
const apiOrigin = 'http://localhost:3000';

async function getJSON(url, options = {}) {
  let response;
  try {
    response = await fetch(`${apiOrigin}${url}`, options);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Backend API is unavailable. Start it from the backend folder and confirm MongoDB is reachable.');
    }
    throw error;
  }

  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
  return result;
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function bookCard(book) {
  const link = node('a', 'group min-w-0');
  link.href = `book.html?slug=${encodeURIComponent(book.slug)}`;
  const authors = (book.authors || []).filter(Boolean);
  const authorNames = authors.map((author) => author.name).join(', ');
  const cover = node('img', 'aspect-[2/3] w-full rounded object-cover shadow-sm ring-1 ring-black/5');
  if (book.coverUrl) cover.src = `${apiOrigin}${book.coverUrl}`;
  else cover.classList.add('hidden');
  cover.alt = `${book.title}${authorNames ? ` by ${authorNames}` : ''}`;
  link.append(cover);
  link.append(node('h3', 'mt-2 line-clamp-2 text-sm font-semibold group-hover:underline', book.title));
  link.append(node('p', 'text-xs text-[#766e64]', authorNames || 'Unknown author'));
  link.append(node('p', 'mt-1 text-xs text-[#8a6d3b]', `★ ${Number(book.rating || 0).toFixed(2)}`));
  return link;
}

function showError(target, error) {
  target.replaceChildren(node('p', 'col-span-full rounded bg-red-50 p-3 text-sm text-red-800', error.message));
  target.classList.remove('hidden');
}
