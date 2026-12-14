const resources = window.adminResources;
const $ = (selector) => document.querySelector(selector);
const apiOrigin = 'http://localhost:3000';
const elements = {
  login: $('#login-panel'),
  dashboard: $('#dashboard'),
  loginForm: $('#login-form'),
  notice: $('#notice'),
  tabs: $('#resource-tabs'),
  heading: $('#resource-heading'),
  rows: $('#record-rows'),
  form: $('#record-form'),
  editor: $('#editor-panel'),
  editorHeading: $('#editor-heading'),
  showHidden: $('#show-hidden'),
  logout: $('#logout')
};

let activeResource = 'books';
let records = [];
let editingId = '';
let credentials = '';
let lookups = { authors: [], genres: [], books: [] };

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(`${apiOrigin}${url}`, {
      ...options,
      headers: {
        ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(credentials ? { Authorization: `Basic ${credentials}` } : {}),
        ...options.headers
      }
    });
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

function showNotice(message, isError = false) {
  elements.notice.textContent = message;
  elements.notice.className = `mb-5 rounded-lg border p-3 text-sm ${isError ? 'border-red-300 bg-red-50 text-red-800' : 'border-green-300 bg-green-50 text-green-800'}`;
}

function hideNotice() {
  elements.notice.classList.add('hidden');
}

function renderTabs() {
  elements.tabs.replaceChildren();
  for (const [key, resource] of Object.entries(resources)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = resource.label;
    button.className = `rounded-full border px-4 py-2 text-sm font-semibold ${key === activeResource ? 'border-[#382110] bg-[#382110] text-white' : 'border-[#c9c2b6] bg-white hover:bg-[#f4f1ea]'}`;
    button.addEventListener('click', async () => {
      activeResource = key;
      closeEditor();
      renderTabs();
      await loadRecords();
    });
    elements.tabs.append(button);
  }
}

async function loadRecords() {
  hideNotice();
  elements.heading.textContent = resources[activeResource].label;
  try {
    const { data } = await request(`/api/admin/${activeResource}`);
    records = data;
    renderRecords();
  } catch (error) {
    showNotice(error.message, true);
  }
}

function recordName(record) {
  return record[resources[activeResource].name[0]] || '(untitled)';
}

function renderRecords() {
  elements.rows.replaceChildren();
  const shown = records.filter((record) =>
    activeResource === 'reviews' || elements.showHidden.checked || record.isVisible !== false
  );
  if (!shown.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.className = 'py-6 text-center text-[#766e64]';
    cell.textContent = 'No items found in this section.';
    row.append(cell);
    elements.rows.append(row);
    return;
  }

  for (const record of shown) {
    const row = document.createElement('tr');
    const name = document.createElement('td');
    const detail = document.createElement('td');
    const state = document.createElement('td');
    const actions = document.createElement('td');
    name.className = 'py-3 pr-3 font-semibold';
    detail.className = 'max-w-48 truncate py-3 pr-3 text-[#766e64]';
    state.className = 'py-3 pr-3';
    actions.className = 'py-3';
    name.textContent = recordName(record);
    detail.textContent = record[resources[activeResource].detail[0]] || '';
    state.textContent = record.isVisible === false
      ? activeResource === 'reviews' ? 'Awaiting approval' : 'Hidden'
      : 'Published';
    state.classList.add(record.isVisible === false ? 'text-amber-700' : 'text-green-700');

    const buttons = document.createElement('div');
    buttons.className = 'flex flex-wrap gap-2';
    buttons.append(
      makeButton('Edit', () => openEditor(record)),
      makeButton(record.isVisible === false ? 'Approve / publish' : 'Hide', () => updateVisibility(record)),
      makeButton('Delete', () => deleteRecord(record))
    );
    actions.append(buttons);
    row.append(name, detail, state, actions);
    elements.rows.append(row);
  }
}

function makeButton(label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.className = 'rounded border border-[#c9c2b6] px-2.5 py-1 hover:bg-[#f4f1ea]';
  button.addEventListener('click', action);
  return button;
}

function makeField([name, label, type, lookup, required], value) {
  const wrapper = document.createElement('label');
  wrapper.className = type === 'checkbox' ? 'flex items-center gap-2 text-sm font-medium' : 'block text-sm font-medium';
  const control = ['textarea', 'array', 'lines'].includes(type)
    ? document.createElement('textarea')
    : ['select', 'multi-select'].includes(type)
      ? document.createElement('select')
      : document.createElement('input');
  control.name = name;
  control.dataset.valueType = type;
  if (type === 'multi-select') control.multiple = true;
  control.required = type === 'select' || Boolean(required);
  if (!['textarea', 'array', 'lines', 'select', 'multi-select'].includes(type)) control.type = type;

  if (type === 'checkbox') {
    control.checked = value !== false;
    wrapper.append(control, document.createTextNode(label));
  } else {
    control.className = 'mt-1 w-full rounded-md border border-[#c9c2b6] px-3 py-2 font-normal focus:border-[#382110] focus:outline-none';
    if (['textarea', 'array', 'lines'].includes(type)) control.rows = type === 'textarea' ? 3 : 2;
    if (type === 'select' || type === 'multi-select') {
      const selected = new Set((Array.isArray(value) ? value : [value])
        .map((item) => typeof item === 'string' ? item : item?.slug)
        .filter(Boolean));
      if (type === 'select') {
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = `Choose ${label.toLowerCase()}`;
        control.append(placeholder);
      }
      for (const item of lookups[lookup]) {
        const option = document.createElement('option');
        option.value = item.slug;
        option.textContent = `${item.name || item.title} (${item.slug})`;
        option.selected = selected.has(item.slug);
        control.append(option);
      }
    } else if (type !== 'file') {
      control.value = type === 'date' && value
        ? String(value).slice(0, 10)
        : Array.isArray(value) ? value.join(type === 'lines' ? '\n' : ', ') : value || '';
    }
    if (type === 'file') control.accept = 'image/jpeg,image/png,image/gif,image/webp';
    wrapper.append(document.createTextNode(label), control);
  }
  return wrapper;
}

async function openEditor(record = null) {
  try {
    lookups = await request('/api/admin/lookups');
    editingId = record ? record._id : '';
    elements.editorHeading.textContent = editingId ? 'Edit item' : `Add ${resources[activeResource].label.toLowerCase()}`;
    elements.form.replaceChildren();
    for (const field of resources[activeResource].fields) {
      elements.form.append(makeField(field, record ? record[field[0]] : ''));
    }

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.textContent = editingId ? 'Save changes' : 'Create item';
    submit.className = 'w-full rounded-md bg-[#382110] px-4 py-2.5 font-semibold text-white hover:bg-[#53352d]';
    elements.form.append(submit);
    elements.editor.classList.remove('hidden');
    elements.editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    showNotice(error.message, true);
  }
}

function closeEditor() {
  editingId = '';
  elements.editor.classList.add('hidden');
}

function formValues() {
  const fields = [...elements.form.elements].filter((element) => element.name && element.dataset.valueType !== 'file');
  return Object.fromEntries(fields.map((element) => {
    const type = element.dataset.valueType;
    let value = type === 'checkbox' ? element.checked : element.value.trim();
    if (type === 'multi-select') {
      value = [...element.selectedOptions].map((option) => option.value);
    } else if (type === 'select' && !value) {
      value = undefined;
    } else if (type === 'array' || type === 'lines') {
      value = value.split(type === 'lines' ? '\n' : ',').map((item) => item.trim()).filter(Boolean);
    } else if (type === 'number' && value !== '') {
      value = Number(value);
    } else if ((type === 'number' || type === 'date') && value === '') {
      value = undefined;
    }
    return [element.name, value];
  }).filter(([, value]) => value !== undefined));
}

async function saveRecord(event) {
  event.preventDefault();
  try {
    const values = formValues();
    const imageInput = elements.form.elements.imageUpload;
    if (activeResource === 'books' && !editingId && !imageInput.files[0]) {
      throw new Error('Upload a cover image before creating a book.');
    }
    if (imageInput && imageInput.files[0]) {
      const body = new FormData();
      body.append('image', imageInput.files[0]);
      const uploaded = await request('/api/admin/upload', { method: 'POST', body });
      values[resources[activeResource].imageField] = uploaded.url;
    }

    const method = editingId ? 'PATCH' : 'POST';
    const url = `/api/admin/${activeResource}${editingId ? `/${editingId}` : ''}`;
    await request(url, { method, body: JSON.stringify(values) });
    closeEditor();
    showNotice('Changes saved.');
    await loadRecords();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function updateVisibility(record) {
  try {
    await request(`/api/admin/${activeResource}/${record._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVisible: record.isVisible === false })
    });
    await loadRecords();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function deleteRecord(record) {
  if (!window.confirm(`Permanently delete "${recordName(record)}"?`)) return;
  try {
    await request(`/api/admin/${activeResource}/${record._id}`, { method: 'DELETE' });
    showNotice('Item deleted.');
    await loadRecords();
  } catch (error) {
    showNotice(error.message, true);
  }
}

elements.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(elements.loginForm));
  credentials = btoa(`${values.username}:${values.password}`);
  try {
    await request('/api/admin/books');
    elements.login.classList.add('hidden');
    elements.dashboard.classList.remove('hidden');
    elements.logout.classList.remove('hidden');
    elements.loginForm.reset();
    renderTabs();
    await loadRecords();
  } catch (error) {
    credentials = '';
    showNotice(error.message, true);
  }
});

elements.form.addEventListener('submit', saveRecord);
elements.showHidden.addEventListener('change', renderRecords);
$('#new-record').addEventListener('click', () => openEditor());
$('#cancel-edit').addEventListener('click', closeEditor);
elements.logout.addEventListener('click', () => {
  credentials = '';
  closeEditor();
  elements.dashboard.classList.add('hidden');
  elements.logout.classList.add('hidden');
  elements.login.classList.remove('hidden');
  showNotice('You have logged out.');
});
