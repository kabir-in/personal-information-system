
(() => {
  'use strict';

  const API = '/api/records';
  const STORAGE_KEY = 'pis_records_v3';
  const MIGRATION_KEY = 'pis_mongodb_migrated';
  const CATEGORIES = [
    { name: 'Family', icon: '♡' },
    { name: 'Friends', icon: '✦' },
    { name: 'Work', icon: '▣' },
    { name: 'Other', icon: '⋯' }
  ];

  const $ = id => document.getElementById(id);
  const dialog = $('record-dialog');
  const form = $('record-form');
  let records = [];
  let toastTimer;

  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
  }

  function makeId() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : `pis-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function normalizeRecord(item) {
    if (!item || !String(item.name || '').trim()) return null;
    return {
      id: String(item.id || makeId()),
      name: String(item.name).trim(),
      email: String(item.email || '').trim(),
      phone: String(item.phone || '').trim(),
      dob: String(item.dob || ''),
      category: CATEGORIES.some(c => c.name === item.category) ? item.category : 'Other',
      address: String(item.address || '').trim(),
      notes: String(item.notes || '').trim(),
      createdAt: Number(item.createdAt) || Date.now(),
      updatedAt: Number(item.updatedAt) || Date.now()
    };
  }

  async function api(url = API, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Server request failed');
    }

    return response.json();
  }

  async function loadRecords() {
    try {
      records = await api();

      // One-time migration from old browser storage
      if (!localStorage.getItem(MIGRATION_KEY)) {
        let oldData = [];

        try {
          oldData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
          if (!oldData.length) {
            oldData = JSON.parse(
              localStorage.getItem('pis_personal_records_v2') ||
              localStorage.getItem('pis_personal_records_v1') ||
              '[]'
            );
          }
        } catch (e) {
          oldData = [];
        }

        if (records.length === 0 && Array.isArray(oldData)) {
          for (const item of oldData) {
            const record = normalizeRecord(item);
            if (record) await api(API, {
              method: 'POST',
              body: JSON.stringify(record)
            });
          }
          records = await api();
        }

        localStorage.setItem(MIGRATION_KEY, 'true');
      }

      render();
      toast('MongoDB connected. Records loaded.');
    } catch (error) {
      console.error(error);
      toast('Cannot connect to server. Check backend connection.');
    }
  }

  function esc(value = '') {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function initials(name = '') {
    return name.trim().split(/\s+/).slice(0, 2)
      .map(p => p[0] || '').join('').toUpperCase() || '?';
  }

  function dateLabel(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' :
      new Intl.DateTimeFormat(undefined, {
        day: 'numeric', month: 'short', year: 'numeric'
      }).format(date);
  }

  function empty(title, message) {
    return `<div class="empty-state">
      <div class="empty-icon">✦</div>
      <b>${esc(title)}</b><p>${esc(message)}</p>
    </div>`;
  }

  function contactLine(r) {
    return [r.email, r.phone].filter(Boolean).join(' · ') ||
      'No contact details added';
  }

  function recordRow(r, actions = false) {
    return `<div class="record-row">
      <div class="avatar">${esc(initials(r.name))}</div>
      <div class="record-main">
        <b>${esc(r.name)}</b>
        <small>${esc(contactLine(r))}</small>
      </div>
      <span class="record-date">${esc(dateLabel(r.updatedAt))}</span>
      ${actions ? `<div class="row-actions">
        <button class="icon-action" data-edit="${esc(r.id)}">✎</button>
        <button class="icon-action" data-delete="${esc(r.id)}">×</button>
      </div>` : ''}
    </div>`;
  }

  function renderDashboard() {
    $('total-count').textContent = records.length;
    $('email-count').textContent = records.filter(r => r.email).length;
    $('phone-count').textContent = records.filter(r => r.phone).length;
    $('category-count').textContent = CATEGORIES.length;

    const recent = [...records]
      .sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);

    $('recent-records').innerHTML = recent.length
      ? recent.map(r => recordRow(r, true)).join('')
      : empty('No records yet', 'Add your first personal profile to get started.');
  }

  function renderRecords() {
    const query = $('search-input').value.trim().toLowerCase();
    const category = $('category-filter').value;

    const filtered = [...records].filter(r =>
      (category === 'all' || r.category === category) &&
      [r.name, r.email, r.phone, r.address, r.notes, r.category]
        .join(' ').toLowerCase().includes(query)
    ).sort((a, b) => b.updatedAt - a.updatedAt);

    $('result-count').textContent =
      `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`;

    $('all-records').innerHTML = filtered.length
      ? `<div class="record-grid">${filtered.map(r => `
        <div class="record-card">
          <div class="avatar">${esc(initials(r.name))}</div>
          <div class="record-main">
            <b>${esc(r.name)}</b>
            <small>${esc(r.category)} · ${esc(contactLine(r))}</small>
          </div>
          <div class="row-actions">
            <button class="icon-action" data-edit="${esc(r.id)}">✎</button>
            <button class="icon-action" data-delete="${esc(r.id)}">×</button>
          </div>
        </div>`).join('')}</div>`
      : empty('No matching records', 'Try changing your search or category filter.');
  }

  function renderCategories() {
    $('category-cards').innerHTML = CATEGORIES.map(c => {
      const count = records.filter(r => r.category === c.name).length;
      return `<button class="category-card" data-category="${c.name}">
        <span class="category-symbol">${c.icon}</span>
        <b>${c.name}</b>
        <small>${count} profiles · View records →</small>
      </button>`;
    }).join('');
  }

  function render() {
    renderDashboard();
    renderRecords();
    renderCategories();
  }

  function switchView(name) {
    const allowed = ['dashboard', 'records', 'categories', 'settings'];
    if (!allowed.includes(name)) name = 'dashboard';

    document.querySelectorAll('.view').forEach(v =>
      v.classList.toggle('active', v.id === `${name}-view`)
    );

    document.querySelectorAll('[data-view]').forEach(b =>
      b.classList.toggle('active', b.dataset.view === name)
    );

    $('page-title').textContent = {
      dashboard: 'Dashboard',
      records: 'All records',
      categories: 'Categories',
      settings: 'Settings & backup'
    }[name];

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openDialog(record = null) {
    form.reset();
    $('record-id').value = record?.id || '';
    $('dialog-title').textContent = record ? 'Edit record' : 'Add new record';

    if (record) {
      $('full-name').value = record.name;
      $('email').value = record.email;
      $('phone').value = record.phone;
      $('dob').value = record.dob;
      $('record-category').value = record.category;
      $('address').value = record.address;
      $('notes').value = record.notes;
    }

    dialog.showModal();
    setTimeout(() => $('full-name').focus(), 50);
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
  }

  async function submitRecord(event) {
    event.preventDefault();

    const id = $('record-id').value;
    const old = records.find(r => r.id === id);

    const record = normalizeRecord({
      id: id || makeId(),
      name: $('full-name').value,
      email: $('email').value,
      phone: $('phone').value,
      dob: $('dob').value,
      category: $('record-category').value,
      address: $('address').value,
      notes: $('notes').value,
      createdAt: old?.createdAt || Date.now(),
      updatedAt: Date.now()
    });

    if (!record) {
      toast('Please enter a full name.');
      return;
    }

    try {
      if (old) {
        await api(`${API}/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify(record)
        });
      } else {
        await api(API, {
          method: 'POST',
          body: JSON.stringify(record)
        });
      }

      records = await api();
      render();
      closeDialog();
      toast(old ? 'Record updated.' : 'Record saved to MongoDB.');
    } catch (error) {
      toast(error.message);
    }
  }

  async function deleteRecord(id) {
    const record = records.find(r => r.id === id);
    if (!record || !confirm(`Delete the record for ${record.name}?`)) return;

    try {
      await api(`${API}/${encodeURIComponent(id)}`, { method: 'DELETE' });
      records = await api();
      render();
      toast('Record deleted.');
    } catch (error) {
      toast(error.message);
    }
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJSON() {
    const backup = {
      app: 'Personal Information System',
      version: 3,
      exportedAt: new Date().toISOString(),
      records
    };

    download(
      `PIS-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(backup, null, 2),
      'application/json'
    );
    toast('JSON backup downloaded.');
  }

  function csvCell(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function exportCSV() {
    const headers = [
      'Name', 'Email', 'Phone', 'Date of Birth',
      'Category', 'Address', 'Notes', 'Created At', 'Updated At'
    ];

    const rows = records.map(r => [
      r.name, r.email, r.phone, r.dob, r.category,
      r.address, r.notes, dateLabel(r.createdAt), dateLabel(r.updatedAt)
    ]);

    const csv = '\uFEFF' +
      [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');

    download(
      `PIS-records-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    toast('CSV file downloaded.');
  }

  async function importJSON(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.records;

      if (!Array.isArray(incoming)) throw new Error('Invalid backup');

      const clean = incoming.map(normalizeRecord).filter(Boolean);

      if (!confirm(`Import ${clean.length} records into MongoDB?`)) return;

      for (const record of clean) {
        const existing = records.find(r => r.id === record.id);

        await api(
          existing ? `${API}/${encodeURIComponent(record.id)}` : API,
          {
            method: existing ? 'PUT' : 'POST',
            body: JSON.stringify(record)
          }
        );
      }

      records = await api();
      render();
      toast(`${clean.length} records imported.`);
    } catch (error) {
      toast(error.message || 'Backup import failed.');
    }

    event.target.value = '';
  }

  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add]');
    if (add) openDialog();

    const nav = event.target.closest('[data-view]');
    if (nav) switchView(nav.dataset.view);

    const go = event.target.closest('[data-nav]');
    if (go) switchView(go.dataset.nav);

    const edit = event.target.closest('[data-edit]');
    if (edit) openDialog(records.find(r => r.id === edit.dataset.edit));

    const remove = event.target.closest('[data-delete]');
    if (remove) deleteRecord(remove.dataset.delete);

    const category = event.target.closest('[data-category]');
    if (category) {
      $('category-filter').value = category.dataset.category;
      $('search-input').value = '';
      switchView('records');
      renderRecords();
    }
  });

  $('search-input').addEventListener('input', renderRecords);
  $('category-filter').addEventListener('change', renderRecords);
  form.addEventListener('submit', submitRecord);
  $('close-dialog').addEventListener('click', closeDialog);
  $('cancel-dialog').addEventListener('click', closeDialog);

  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeDialog();
  });

  $('export-json').addEventListener('click', exportJSON);
  $('export-csv').addEventListener('click', exportCSV);
  $('import-json').addEventListener('change', importJSON);

  $('clear-records').addEventListener('click', async () => {
    if (!records.length) {
      toast('There are no records to clear.');
      return;
    }

    if (!confirm('Permanently delete all MongoDB records?')) return;

    try {
      for (const record of [...records]) {
        await api(`${API}/${encodeURIComponent(record.id)}`, {
          method: 'DELETE'
        });
      }

      records = [];
      render();
      toast('All records deleted.');
    } catch (error) {
      toast(error.message);
    }
  });

  loadRecords();
})();
