(() => {
  'use strict';
  const STORAGE_KEY = 'pis_records_v3';
  const OLD_KEYS = ['pis_personal_records_v1', 'pis_personal_records_v2'];
  const CATEGORIES = [
    {name:'Family', icon:'♡', tone:'green'},
    {name:'Friends', icon:'✦', tone:'blue'},
    {name:'Work', icon:'▣', tone:'orange'},
    {name:'Other', icon:'⋯', tone:'violet'}
  ];
  const $ = id => document.getElementById(id);
  const dialog = $('record-dialog');
  const form = $('record-form');
  let records = [];
  let toastTimer;

  function loadRecords() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const key of OLD_KEYS) {
          raw = localStorage.getItem(key);
          if (raw) break;
        }
      }
      const parsed = raw ? JSON.parse(raw) : [];
      records = Array.isArray(parsed) ? parsed.map(normalizeRecord).filter(Boolean) : [];
    } catch (error) {
      records = [];
      console.error('Could not load PIS records:', error);
      toast('Saved data could not be read. Import a backup if available.');
    }
  }
  function normalizeRecord(item) {
    if (!item || typeof item !== 'object' || !String(item.name || '').trim()) return null;
    return {
      id: String(item.id || makeId()), name: String(item.name).trim(),
      email: String(item.email || '').trim(), phone: String(item.phone || '').trim(),
      dob: String(item.dob || ''), category: CATEGORIES.some(c => c.name === item.category) ? item.category : 'Other',
      address: String(item.address || '').trim(), notes: String(item.notes || '').trim(),
      createdAt: Number(item.createdAt) || Date.now(), updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now()
    };
  }
  function makeId() { return (crypto && crypto.randomUUID) ? crypto.randomUUID() : `pis-${Date.now()}-${Math.random().toString(16).slice(2)}`; }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); return true; }
    catch (error) { console.error(error); toast('Could not save. Browser storage may be full. Export a backup or free space.'); return false; }
  }
  function esc(value='') { return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function initials(name='') { return name.trim().split(/\s+/).slice(0,2).map(p => p[0] || '').join('').toUpperCase() || '?'; }
  function dateLabel(value) { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined,{day:'numeric',month:'short',year:'numeric'}).format(date); }
  function toast(message) { const node = $('toast'); node.textContent = message; node.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 2600); }
  function empty(title, message) { return `<div class="empty-state"><div class="empty-icon">✦</div><b>${esc(title)}</b><p>${esc(message)}</p></div>`; }
  function contactLine(r) { return [r.email,r.phone].filter(Boolean).join(' · ') || 'No contact details added'; }
  function recordRow(r, actions=false) {
    return `<div class="record-row"><div class="avatar">${esc(initials(r.name))}</div><div class="record-main"><b>${esc(r.name)}</b><small>${esc(contactLine(r))}</small></div><span class="record-date">${esc(dateLabel(r.updatedAt))}</span>${actions ? `<div class="row-actions"><button class="icon-action" data-edit="${esc(r.id)}" aria-label="Edit ${esc(r.name)}" title="Edit">✎</button><button class="icon-action" data-delete="${esc(r.id)}" aria-label="Delete ${esc(r.name)}" title="Delete">×</button></div>` : ''}</div>`;
  }
  function renderDashboard() {
    $('total-count').textContent = records.length;
    $('email-count').textContent = records.filter(r => r.email).length;
    $('phone-count').textContent = records.filter(r => r.phone).length;
    $('category-count').textContent = CATEGORIES.length;
    const recent = [...records].sort((a,b) => b.updatedAt - a.updatedAt).slice(0,5);
    $('recent-records').innerHTML = recent.length ? recent.map(r => recordRow(r,true)).join('') : empty('No records yet','Add your first personal profile to get started.');
  }
  function renderRecords() {
    const query = $('search-input').value.trim().toLowerCase();
    const category = $('category-filter').value;
    const filtered = [...records].filter(r => (category === 'all' || r.category === category) && [r.name,r.email,r.phone,r.address,r.notes,r.category].join(' ').toLowerCase().includes(query)).sort((a,b) => b.updatedAt-a.updatedAt);
    $('result-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`;
    $('all-records').innerHTML = filtered.length ? `<div class="record-grid">${filtered.map(r => `<div class="record-card"><div class="avatar">${esc(initials(r.name))}</div><div class="record-main"><b>${esc(r.name)}</b><small>${esc(r.category)} · ${esc(contactLine(r))}</small></div><div class="row-actions"><button class="icon-action" data-edit="${esc(r.id)}" aria-label="Edit">✎</button><button class="icon-action" data-delete="${esc(r.id)}" aria-label="Delete">×</button></div></div>`).join('')}</div>` : empty(query || category !== 'all' ? 'No matching records' : 'Your directory is empty',query || category !== 'all' ? 'Try changing your search or category filter.' : 'Add your first personal record.');
  }
  function renderCategories() {
    $('category-cards').innerHTML = CATEGORIES.map(c => {
      const count = records.filter(r => r.category === c.name).length;
      return `<button class="category-card" data-category="${c.name}"><span class="category-symbol">${c.icon}</span><b>${c.name}</b><small>${count} ${count === 1 ? 'profile' : 'profiles'} · View records →</small></button>`;
    }).join('');
  }
  function render() { renderDashboard(); renderRecords(); renderCategories(); }
  function switchView(name) {
    const allowed = ['dashboard','records','categories','settings'];
    if (!allowed.includes(name)) name = 'dashboard';
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `${name}-view`));
    document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    $('page-title').textContent = ({dashboard:'Dashboard',records:'All records',categories:'Categories',settings:'Settings & backup'})[name];
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function openDialog(record=null) {
    form.reset(); $('record-id').value = record?.id || '';
    $('dialog-title').textContent = record ? 'Edit record' : 'Add new record';
    if (record) {
      $('full-name').value = record.name; $('email').value = record.email; $('phone').value = record.phone;
      $('dob').value = record.dob; $('record-category').value = record.category;
      $('address').value = record.address; $('notes').value = record.notes;
    }
    dialog.showModal();
    setTimeout(() => $('full-name').focus(), 50);
  }
  function closeDialog() { if (dialog.open) dialog.close(); }
  function submitRecord(event) {
    event.preventDefault();
    const name = $('full-name').value.trim();
    if (!name) { toast('Please enter a full name.'); $('full-name').focus(); return; }
    const id = $('record-id').value;
    const old = records.find(r => r.id === id);
    const record = normalizeRecord({id:id || makeId(), name, email:$('email').value, phone:$('phone').value, dob:$('dob').value, category:$('record-category').value, address:$('address').value, notes:$('notes').value, createdAt:old?.createdAt || Date.now(), updatedAt:Date.now()});
    const next = old ? records.map(r => r.id === id ? record : r) : [record,...records];
    const previous = records; records = next;
    if (!persist()) { records = previous; return; }
    render(); closeDialog(); toast(old ? 'Record updated successfully.' : 'Record saved successfully.');
  }
  function deleteRecord(id) {
    const record = records.find(r => r.id === id);
    if (!record || !confirm(`Delete the record for ${record.name}?`)) return;
    const previous = records; records = records.filter(r => r.id !== id);
    if (!persist()) { records = previous; return; }
    render(); toast('Record deleted.');
  }
  function download(filename, content, type) {
    const blob = new Blob([content], {type}); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportJSON() {
    const backup = {app:'Personal Information System',version:3,exportedAt:new Date().toISOString(),records};
    download(`PIS-backup-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(backup,null,2),'application/json'); toast('JSON backup downloaded.');
  }
  function csvCell(value) { return `"${String(value ?? '').replace(/"/g,'""')}"`; }
  function exportCSV() {
    const headers = ['Name','Email','Phone','Date of Birth','Category','Address','Notes','Created At','Updated At'];
    const rows = records.map(r => [r.name,r.email,r.phone,r.dob,r.category,r.address,r.notes,dateLabel(r.createdAt),dateLabel(r.updatedAt)]);
    const csv = '\uFEFF' + [headers,...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
    download(`PIS-records-${new Date().toISOString().slice(0,10)}.csv`,csv,'text/csv;charset=utf-8'); toast('CSV file downloaded.');
  }
  async function importJSON(event) {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.records;
      if (!Array.isArray(incoming)) throw new Error('Invalid backup format');
      const clean = incoming.map(normalizeRecord).filter(Boolean);
      if (!confirm(`Import ${clean.length} valid records? Existing records with the same ID will be updated; other records will be kept.`)) { event.target.value=''; return; }
      const map = new Map(records.map(r => [r.id,r])); clean.forEach(r => map.set(r.id,r));
      const previous = records; records = [...map.values()];
      if (!persist()) records = previous; else { render(); toast(`${clean.length} records imported.`); }
    } catch (error) { toast('This backup file is invalid or could not be read.'); }
    event.target.value = '';
  }

  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add]'); if (add) openDialog();
    const nav = event.target.closest('[data-view]'); if (nav) switchView(nav.dataset.view);
    const go = event.target.closest('[data-nav]'); if (go) switchView(go.dataset.nav);
    const edit = event.target.closest('[data-edit]'); if (edit) openDialog(records.find(r => r.id === edit.dataset.edit));
    const remove = event.target.closest('[data-delete]'); if (remove) deleteRecord(remove.dataset.delete);
    const category = event.target.closest('[data-category]'); if (category) { $('category-filter').value = category.dataset.category; $('search-input').value=''; switchView('records'); renderRecords(); }
  });
  $('search-input').addEventListener('input',renderRecords);
  $('category-filter').addEventListener('change',renderRecords);
  form.addEventListener('submit',submitRecord);
  $('close-dialog').addEventListener('click',closeDialog);
  $('cancel-dialog').addEventListener('click',closeDialog);
  dialog.addEventListener('click',event => { if (event.target === dialog) closeDialog(); });
  $('export-json').addEventListener('click',exportJSON);
  $('export-csv').addEventListener('click',exportCSV);
  $('import-json').addEventListener('change',importJSON);
  $('clear-records').addEventListener('click',() => {
    if (!records.length) { toast('There are no records to clear.'); return; }
    if (!confirm('Permanently delete all records from this browser? Export a backup first if you may need them later.')) return;
    const previous=records; records=[]; if (!persist()) records=previous; else { render(); toast('All records cleared.'); }
  });
  loadRecords(); render();
})();
