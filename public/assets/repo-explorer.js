(function () {
  const container = document.getElementById('repo-explorer-list');
  const searchInput = document.getElementById('repo-explorer-search');
  const langSelect = document.getElementById('repo-explorer-lang');
  const sortSelect = document.getElementById('repo-explorer-sort');
  const sourceFilterBtn = document.getElementById('repo-explorer-hide-forks');
  const refreshBtn = document.getElementById('repo-explorer-refresh');
  const countEl = document.getElementById('repo-explorer-count');
  const statusEl = document.getElementById('repo-explorer-status');
  const showMoreBtn = document.getElementById('repo-explorer-more');

  if (!container) return;

  const PAGE_SIZE = 12;
  let allRepos = [];
  let visibleLimit = PAGE_SIZE;
  let hideForks = false;
  let loading = false;

  const LANG_COLORS = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Swift: '#f05138',
    Dart: '#00b4ab',
    Python: '#3572a5',
    Java: '#b07219',
    Kotlin: '#a97bff',
    'C#': '#178600',
    'C++': '#f34b7d',
    PHP: '#4f5d95',
    Shell: '#89e051',
    Vue: '#41b883',
  };

  function safeGitHubUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
        return parsed.href;
      }
      return '';
    } catch {
      return '';
    }
  }

  function formatRelativeDate(iso) {
    if (!iso) return '';
    const diffMs = Date.now() - Date.parse(iso);
    if (!Number.isFinite(diffMs) || diffMs < 0) return '';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${Math.max(1, mins)}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;
    return `${Math.floor(months / 12)}y ago`;
  }

  function populateLanguageFilter(languages) {
    if (!langSelect) return;
    const prev = langSelect.value;
    langSelect.innerHTML = '';
    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = `All languages (${allRepos.length})`;
    langSelect.appendChild(allOpt);

    languages.forEach((entry) => {
      const opt = document.createElement('option');
      opt.value = entry.name;
      opt.textContent = `${entry.name} (${entry.count})`;
      langSelect.appendChild(opt);
    });
    if (prev && Array.from(langSelect.options).some((o) => o.value === prev)) {
      langSelect.value = prev;
    }
  }

  function getFilteredRepos() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const lang = langSelect ? langSelect.value : '';
    const sort = sortSelect ? sortSelect.value : 'updated';

    const list = allRepos.filter((repo) => {
      if (hideForks && repo.isFork) return false;
      if (lang && repo.language !== lang) return false;
      if (!q) return true;
      const haystack = [
        repo.name,
        repo.description,
        repo.language,
        ...(Array.isArray(repo.topics) ? repo.topics : []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    list.sort((a, b) => {
      if (sort === 'stars') {
        return (b.stars || 0) - (a.stars || 0) || a.name.localeCompare(b.name);
      }
      if (sort === 'name') {
        return a.name.localeCompare(b.name);
      }
      const ta = a.updatedAt ? Date.parse(a.updatedAt) : 0;
      const tb = b.updatedAt ? Date.parse(b.updatedAt) : 0;
      return tb - ta;
    });

    return list;
  }

  function renderRepos() {
    const filtered = getFilteredRepos();
    const slice = filtered.slice(0, visibleLimit);

    container.innerHTML = '';
    if (countEl) {
      countEl.textContent =
        filtered.length === allRepos.length
          ? `${allRepos.length} repositories`
          : `${filtered.length} of ${allRepos.length} shown`;
    }

    if (slice.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'repo-explorer-empty';
      empty.textContent = loading
        ? 'Loading repositories...'
        : 'No repositories match your current search or language filter.';
      container.appendChild(empty);
      if (showMoreBtn) showMoreBtn.classList.add('hidden');
      return;
    }

    const frag = document.createDocumentFragment();
    slice.forEach((repo) => {
      const card = document.createElement('article');
      card.className = 'repo-item';

      const top = document.createElement('div');
      top.className = 'repo-item-top';

      const safeHref = safeGitHubUrl(repo.url);
      const link = document.createElement('a');
      link.className = 'repo-item-title';
      link.textContent = repo.name;
      if (safeHref) {
        link.href = safeHref;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      top.appendChild(link);

      if (repo.isFork) {
        const forkLabel = document.createElement('span');
        forkLabel.className = 'repo-item-fork';
        forkLabel.textContent = 'Fork';
        top.appendChild(forkLabel);
      }

      card.appendChild(top);

      if (repo.description) {
        const desc = document.createElement('p');
        desc.className = 'repo-item-desc';
        desc.textContent = repo.description;
        card.appendChild(desc);
      }

      const meta = document.createElement('div');
      meta.className = 'repo-item-meta';

      if (repo.language) {
        const langWrap = document.createElement('span');
        langWrap.className = 'repo-item-lang';
        const dot = document.createElement('span');
        dot.className = 'repo-item-dot';
        dot.style.backgroundColor =
          repo.languageColor || LANG_COLORS[repo.language] || '#8b949e';
        langWrap.appendChild(dot);
        langWrap.appendChild(document.createTextNode(repo.language));
        meta.appendChild(langWrap);
      }

      if (repo.stars > 0) {
        const stars = document.createElement('span');
        stars.textContent = `★ ${repo.stars}`;
        meta.appendChild(stars);
      }

      if (repo.forks > 0) {
        const forks = document.createElement('span');
        forks.textContent = `⑂ ${repo.forks}`;
        meta.appendChild(forks);
      }

      const rel = formatRelativeDate(repo.updatedAt);
      if (rel) {
        const upd = document.createElement('span');
        upd.textContent = `Updated ${rel}`;
        meta.appendChild(upd);
      }

      card.appendChild(meta);
      frag.appendChild(card);
    });

    container.appendChild(frag);

    if (showMoreBtn) {
      const remaining = filtered.length - slice.length;
      showMoreBtn.classList.toggle('hidden', remaining <= 0);
      if (remaining > 0) {
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        showMoreBtn.textContent = `Show ${nextBatch} more (${remaining} remaining)`;
      }
    }
  }

  async function loadRepos(forceRefresh) {
    if (loading) return;
    loading = true;
    if (statusEl) statusEl.textContent = 'Syncing public repositories...';
    if (refreshBtn) refreshBtn.disabled = true;

    try {
      const url = forceRefresh ? '/api/github-repos?refresh=1' : '/api/github-repos';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Unable to load repositories');
      const data = await res.json();
      allRepos = Array.isArray(data.repos) ? data.repos : [];
      populateLanguageFilter(Array.isArray(data.languages) ? data.languages : []);
      if (statusEl) {
        statusEl.textContent = data.source === 'github-api' ? 'Synced live from GitHub' : 'Synced from public GitHub profile';
      }
    } catch {
      if (statusEl) statusEl.textContent = 'Unable to load repositories right now.';
    } finally {
      loading = false;
      if (refreshBtn) refreshBtn.disabled = false;
      renderRepos();
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      visibleLimit = PAGE_SIZE;
      renderRepos();
    });
  }
  if (langSelect) {
    langSelect.addEventListener('change', () => {
      visibleLimit = PAGE_SIZE;
      renderRepos();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      visibleLimit = PAGE_SIZE;
      renderRepos();
    });
  }
  if (sourceFilterBtn) {
    sourceFilterBtn.addEventListener('click', () => {
      hideForks = !hideForks;
      sourceFilterBtn.setAttribute('aria-pressed', hideForks ? 'true' : 'false');
      visibleLimit = PAGE_SIZE;
      renderRepos();
    });
  }
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => loadRepos(true));
  }
  if (showMoreBtn) {
    showMoreBtn.addEventListener('click', () => {
      visibleLimit += PAGE_SIZE;
      renderRepos();
    });
  }

  loadRepos(false);
})();
