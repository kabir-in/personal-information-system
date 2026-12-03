
(() => {
  const STORAGE_KEY = "pis_personal_records_v1";
  const $ = (id) => document.getElementById(id);
  const dialog = $("record-dialog");
  const form = $("record-form");

  let records = [];

  try {
    records = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    records = [];
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2)
      .map(part => part[0] || "").join("").toUpperCase();
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(
      () => toast.classList.remove("show"), 2400
    );
  }

  function emptyState(title, message) {
    return `<div class="empty-state">
      <div class="empty-icon">✦</div>
      <strong>${title}</strong><p>${message}</p>
    </div>`;
  }

  function formatDate(timestamp) {
    return new Intl.DateTimeFormat(undefined, {
      day: "numeric", month: "short", year: "numeric"
    }).format(new Date(timestamp));
  }

  function recordMarkup(record, compact = false) {
    const contact = [record.email, record.phone]
      .filter(Boolean).join(" · ") || "No contact details added";

    const actions = compact ? "" : `
      <div class="card-actions">
        <button class="icon-btn" data-edit="${record.id}">✎</button>
        <button class="icon-btn" data-delete="${record.id}">×</button>
      </div>`;

    return `<div class="${compact ? "record-row" : "record-card"}">
      <div class="avatar">${escapeHTML(initials(record.name))}</div>
      <div class="record-main">
        <strong>${escapeHTML(record.name)}</strong>
        <small>${escapeHTML(contact)}</small>
      </div>
      ${compact ? `<span class="record-meta">${escapeHTML(record.updatedLabel || "")}</span>` : actions}
    </div>`;
  }

  function renderAll() {
    const query = $("search-input").value.trim().toLowerCase();

    const filtered = [...records]
      .filter(r => [r.name, r.email, r.phone, r.address]
        .join(" ").toLowerCase().includes(query))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    $("result-count").textContent =
      `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;

    $("all-records").innerHTML = filtered.length
      ? filtered.map(r => recordMarkup(r)).join("")
      : emptyState(
          query ? "No matching records" : "Your directory is empty",
          query ? "Try another search." : "Add your first personal record."
        );
  }

  function render() {
    $("total-count").textContent = records.length;
    $("email-count").textContent =
      records.filter(r => r.email).length;
    $("phone-count").textContent =
      records.filter(r => r.phone).length;

    const sorted = [...records].sort(
      (a, b) => b.updatedAt - a.updatedAt
    );

    $("recent-records").innerHTML = sorted.length
      ? sorted.slice(0, 4).map(r =>
          recordMarkup({
            ...r,
            updatedLabel: formatDate(r.updatedAt)
          }, true)
        ).join("")
      : emptyState(
          "No records yet",
          "Add your first personal record to get started."
        );

    renderAll();
  }

  function openDialog(record = null) {
    form.reset();
    $("record-id").value = record?.id || "";
    $("dialog-title").textContent =
      record ? "Edit record" : "Add new record";

    if (record) {
      $("full-name").value = record.name || "";
      $("email").value = record.email || "";
      $("phone").value = record.phone || "";
      $("dob").value = record.dob || "";
      $("gender").value = record.gender || "";
      $("address").value = record.address || "";
      $("notes").value = record.notes || "";
    }

    dialog.showModal();
    $("full-name").focus();
  }

  function closeDialog() {
    dialog.close();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const name = $("full-name").value.trim();
    if (!name) {
      showToast("Please enter a full name.");
      return;
    }

    const id = $("record-id").value;
    const previous = records.find(r => r.id === id);

    const record = {
      id: id || (crypto.randomUUID
        ? crypto.randomUUID() : String(Date.now())),
      name,
      email: $("email").value.trim(),
      phone: $("phone").value.trim(),
      dob: $("dob").value,
      gender: $("gender").value,
      address: $("address").value.trim(),
      notes: $("notes").value.trim(),
      createdAt: previous?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    records = previous
      ? records.map(r => r.id === id ? record : r)
      : [record, ...records];

    persist();
    render();
    closeDialog();
    showToast(previous ? "Record updated." : "Record saved.");
  }

  function deleteRecord(id) {
    const record = records.find(r => r.id === id);

    if (!record || !confirm(
      `Delete the record for ${record.name}?`
    )) return;

    records = records.filter(r => r.id !== id);
    persist();
    render();
    showToast("Record deleted.");
  }

  function switchView(view) {
    document.querySelectorAll(".page").forEach(page => {
      page.classList.toggle(
        "active-page", page.id === `${view}-view`
      );
    });

    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });

    $("page-name").textContent =
      view === "dashboard" ? "Dashboard" : "Personal Records";
  }

  $("add-record-top").addEventListener("click", () => openDialog());
  $("add-record-list").addEventListener("click", () => openDialog());
  $("close-dialog").addEventListener("click", closeDialog);
  $("cancel-dialog").addEventListener("click", closeDialog);

  form.addEventListener("submit", handleSubmit);
  $("search-input").addEventListener("input", renderAll);

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-go]").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.go));
  });

  document.addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]");
    const remove = event.target.closest("[data-delete]");

    if (edit) {
      openDialog(records.find(r => r.id === edit.dataset.edit));
    }

    if (remove) {
      deleteRecord(remove.dataset.delete);
    }
  });

  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeDialog();
  });

  render();
})();
