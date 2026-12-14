async function renderCollection() {
  const target = qs('#dynamic-collection');
  if (!target) return;

  target.classList.add('hidden');
  target.replaceChildren();
  try {
    const endpoint = location.pathname.endsWith('tags.html') ? '/api/tags' : '/api/lists';
    const { data } = await getJSON(endpoint);
    target.classList.remove('hidden');
    if (endpoint === '/api/tags') {
      for (const tag of data) {
        const link = node('a', 'rounded-full bg-[#f4f1ea] px-4 py-2 text-sm font-medium hover:bg-[#e9e3d8]', `${tag.name} · ${tag.count}`);
        link.href = `search.html?q=${encodeURIComponent(tag.name)}`;
        target.append(link);
      }
      return;
    }

    for (const list of data) {
      const card = node('article', 'rounded-xl border border-[#e3ddd2] bg-white p-5');
      card.append(node('h2', 'font-serif text-xl font-semibold', list.title));
      card.append(node('p', 'mt-2 text-sm leading-6 text-[#655d53]', list.description));
      card.append(node('p', 'mt-3 text-xs text-[#8a8175]', `${list.books.length} books · ${list.voterCount} voters`));
      const books = node('div', 'mt-3 flex gap-3 overflow-x-auto');
      for (const book of list.books.slice(0, 5)) books.append(bookCard(book));
      card.append(books);
      target.append(card);
    }
  } catch (error) {
    showError(target, error);
  }
}

renderCollection();
