(function () {
  const modal = document.getElementById('inbox-modal');
  const openBtns = document.querySelectorAll('[data-open-inbox]');
  const closeBtn = document.getElementById('inbox-modal-close');
  const authView = document.getElementById('inbox-auth-view');
  const setupHint = document.getElementById('inbox-setup-hint');
  const authTitle = document.getElementById('inbox-auth-title');
  const authInput = document.getElementById('inbox-auth-input');
  const authSubmit = document.getElementById('inbox-auth-submit');
  const authError = document.getElementById('inbox-auth-error');
  const authForm = document.getElementById('inbox-auth-form');

  const listView = document.getElementById('inbox-list-view');
  const listContainer = document.getElementById('inbox-messages-list');
  const statusFilters = document.querySelectorAll('.inbox-status-filter');
  const countEl = document.getElementById('inbox-count');
  const refreshBtn = document.getElementById('inbox-refresh-btn');
  const logoutBtn = document.getElementById('inbox-logout-btn');
  const toastEl = document.getElementById('inbox-toast');

  if (!modal) return;

  // Kept strictly in JS memory — never stored in localStorage/sessionStorage
  let sessionToken = '';
  let adminMode = 'login'; // 'setup' | 'login'
  let messages = [];
  let activeFilter = 'all';

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    window.setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function authHeaders() {
    return sessionToken
      ? { Authorization: `Bearer ${sessionToken}`, 'Content-Type': 'application/json' }
      : { 'Content-Type': 'application/json' };
  }

  function formatDate(iso) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso || '';
    }
  }

  function getInboxUi() {
    const ui = window.__portfolioI18n?.getLabel?.('inboxUi');
    return ui && typeof ui === 'object' ? ui : null;
  }

  function showAuthScreen(mode, message) {
    const ui = getInboxUi();
    adminMode = mode;
    if (authView) authView.classList.remove('hidden');
    if (listView) listView.classList.add('hidden');
    if (authError) {
      authError.textContent = message || '';
      authError.classList.toggle('hidden', !message);
    }
    if (mode === 'setup') {
      if (authTitle) authTitle.textContent = ui?.setupTitle || 'Create Inbox Password';
      if (setupHint) {
        setupHint.textContent =
          ui?.setupHint ||
          'First-run setup: choose an 8+ character password to protect your contact inbox. It is hashed and stored securely on the server.';
      }
      if (authInput) authInput.placeholder = ui?.setupInputPh || 'Choose admin password (8+ chars)';
      if (authSubmit) authSubmit.textContent = ui?.setupSubmit || 'Save Password & Open Inbox';
    } else {
      if (authTitle) authTitle.textContent = ui?.loginTitle || 'Unlock Contact Inbox';
      if (setupHint) {
        setupHint.textContent =
          ui?.loginHint ||
          'Enter your inbox password or configured ADMIN_TOKEN to view and triage messages.';
      }
      if (authInput) authInput.placeholder = ui?.loginInputPh || 'Admin password or token';
      if (authSubmit) authSubmit.textContent = ui?.loginSubmit || 'Unlock Inbox';
    }
  }

  function renderMessages() {
    if (!listContainer) return;
    const ui = getInboxUi();
    listContainer.innerHTML = '';

    const filtered = messages.filter((m) =>
      activeFilter === 'all' ? true : m.status === activeFilter
    );

    if (countEl) {
      countEl.textContent =
        filtered.length === messages.length
          ? `${messages.length} ${ui?.totalSuffix || 'total'}`
          : `${filtered.length} / ${messages.length}`;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent =
        messages.length === 0
          ? ui?.emptyAll || 'No messages received yet.'
          : `No ${activeFilter} messages.`;
      listContainer.appendChild(empty);
      return;
    }

    const statusLabels = ui?.statuses || { new: 'New', read: 'Read', replied: 'Replied', archived: 'Archived' };

    filtered.forEach((msg) => {
      const card = document.createElement('article');
      card.className = `inbox-msg inbox-msg--${msg.status || 'new'}`;

      const head = document.createElement('div');
      head.className = 'inbox-msg-head';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'inbox-msg-title-wrap';
      const subj = document.createElement('div');
      subj.className = 'inbox-msg-subject';
      subj.textContent = msg.subject || 'Portfolio Inquiry';
      const sender = document.createElement('div');
      sender.className = 'inbox-msg-sender';
      sender.textContent = `${msg.name} · ${msg.email} · ${formatDate(msg.receivedAt)}`;
      titleWrap.appendChild(subj);
      titleWrap.appendChild(sender);

      const statusKey = msg.status || 'new';
      const statusLabel = document.createElement('span');
      statusLabel.className = 'inbox-msg-status';
      statusLabel.textContent = (statusLabels[statusKey] || statusKey).toUpperCase();

      head.appendChild(titleWrap);
      head.appendChild(statusLabel);
      card.appendChild(head);

      const body = document.createElement('p');
      body.className = 'inbox-msg-body';
      body.textContent = msg.message || '';
      card.appendChild(body);

      const controls = document.createElement('div');
      controls.className = 'inbox-msg-controls';

      const statusSelect = document.createElement('select');
      statusSelect.className = 'inbox-select';
      statusSelect.setAttribute('aria-label', `Status for ${msg.subject || 'message'}`);
      ['new', 'read', 'replied', 'archived'].forEach((val) => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = statusLabels[val] || val;
        if (statusKey === val) opt.selected = true;
        statusSelect.appendChild(opt);
      });
      statusSelect.addEventListener('change', () => {
        updateMessage(msg.id, { status: statusSelect.value });
      });

      const replyLink = document.createElement('a');
      replyLink.className = 'inbox-btn';
      replyLink.href = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(`Re: ${msg.subject || 'Portfolio Inquiry'}`)}`;
      replyLink.textContent = ui?.reply || 'Reply via Email';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'inbox-btn inbox-btn--danger';
      delBtn.textContent = ui?.del || 'Delete';
      delBtn.addEventListener('click', () => deleteMessage(msg.id));

      controls.appendChild(statusSelect);
      controls.appendChild(replyLink);
      controls.appendChild(delBtn);
      card.appendChild(controls);

      listContainer.appendChild(card);
    });
  }

  async function loadMessages() {
    if (!sessionToken) return;
    try {
      const res = await fetch('/api/contact/messages', {
        headers: authHeaders(),
      });
      if (res.status === 401 || res.status === 503) {
        sessionToken = '';
        showAuthScreen('login', 'Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Failed to load messages');
      const data = await res.json();
      messages = Array.isArray(data.messages) ? data.messages : [];
      if (authView) authView.classList.add('hidden');
      if (listView) listView.classList.remove('hidden');
      renderMessages();
    } catch {
      showToast('Unable to load inbox right now.');
    }
  }

  async function updateMessage(id, patch) {
    try {
      const res = await fetch(`/api/contact/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error('Update failed');
      const data = await res.json();
      const idx = messages.findIndex((m) => m.id === id);
      if (idx !== -1 && data.message) {
        messages[idx] = data.message;
      }
      renderMessages();
      showToast('Message updated');
    } catch {
      showToast('Could not update message.');
    }
  }

  async function deleteMessage(id) {
    try {
      const res = await fetch(`/api/contact/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed');
      messages = messages.filter((m) => m.id !== id);
      renderMessages();
      showToast('Message deleted');
    } catch {
      showToast('Could not delete message.');
    }
  }

  async function openInboxModal() {
    // Close contact modal if open
    const contactModal = document.getElementById('contact-modal');
    if (contactModal && !contactModal.classList.contains('hidden')) {
      contactModal.classList.add('hidden');
    }
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    if (sessionToken) {
      await loadMessages();
      return;
    }

    try {
      const res = await fetch('/api/admin/status');
      const status = await res.json();
      showAuthScreen(status.needsSetup ? 'setup' : 'login');
    } catch {
      showAuthScreen('login', 'Unable to reach inbox server.');
    }
  }

  function closeInboxModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  openBtns.forEach((btn) => btn.addEventListener('click', openInboxModal));
  if (closeBtn) closeBtn.addEventListener('click', closeInboxModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeInboxModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeInboxModal();
    }
  });

  if (authForm) {
    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = authInput ? authInput.value.trim() : '';
      if (!password) {
        showAuthScreen(adminMode, 'Please enter a password.');
        return;
      }
      if (authSubmit) authSubmit.disabled = true;
      try {
        const endpoint = adminMode === 'setup' ? '/api/admin/setup' : '/api/admin/login';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        const data = await res.json();
        if (!res.ok) {
          showAuthScreen(adminMode, data.error || 'Authentication failed.');
          return;
        }
        sessionToken = data.token || '';
        if (authInput) authInput.value = '';
        await loadMessages();
      } catch {
        showAuthScreen(adminMode, 'Network error while signing in.');
      } finally {
        if (authSubmit) authSubmit.disabled = false;
      }
    });
  }

  statusFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.inboxFilter || 'all';
      statusFilters.forEach((b) =>
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false')
      );
      renderMessages();
    });
  });

  if (refreshBtn) refreshBtn.addEventListener('click', loadMessages);
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await fetch('/api/admin/logout', { method: 'POST', headers: authHeaders() });
      } catch {
        // Ignore network errors on sign out
      }
      sessionToken = '';
      messages = [];
      showAuthScreen('login');
    });
  }

  window.addEventListener('portfolio:lang-change', () => {
    if (!modal.classList.contains('hidden')) {
      if (authView && !authView.classList.contains('hidden')) {
        showAuthScreen(adminMode);
      } else if (listView && !listView.classList.contains('hidden')) {
        renderMessages();
      }
    }
  });
})();
