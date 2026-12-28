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

  const drawerEl = document.getElementById('repo-preview-drawer');
  const drawerCloseBtn = document.getElementById('repo-drawer-close');
  const drawerTitleEl = document.getElementById('repo-drawer-title');
  const drawerLangEl = document.getElementById('repo-drawer-lang');
  const drawerForkEl = document.getElementById('repo-drawer-fork');
  const drawerDescEl = document.getElementById('repo-drawer-desc');
  const drawerStarsEl = document.getElementById('repo-drawer-stars');
  const drawerForksEl = document.getElementById('repo-drawer-forks');
  const drawerBranchEl = document.getElementById('repo-drawer-branch');
  const drawerUpdatedEl = document.getElementById('repo-drawer-updated');
  const drawerStarsLbl = document.getElementById('repo-drawer-stars-lbl');
  const drawerForksLbl = document.getElementById('repo-drawer-forks-lbl');
  const drawerBranchLbl = document.getElementById('repo-drawer-branch-lbl');
  const drawerUpdatedLbl = document.getElementById('repo-drawer-updated-lbl');
  const drawerTopicsEl = document.getElementById('repo-drawer-topics');
  const drawerModeRenderedBtn = document.getElementById('repo-readme-mode-rendered');
  const drawerModeRawBtn = document.getElementById('repo-readme-mode-raw');
  const drawerCopyMdBtn = document.getElementById('repo-readme-copy');
  const drawerStatusEl = document.getElementById('repo-drawer-status');
  const drawerReadmeEl = document.getElementById('repo-drawer-readme');
  const drawerReadmeRawEl = document.getElementById('repo-drawer-readme-raw');
  const drawerLiveLink = document.getElementById('repo-drawer-live');
  const drawerGithubLink = document.getElementById('repo-drawer-github');
  const drawerCopyUrlBtn = document.getElementById('repo-drawer-copy-url');

  if (!container) return;

  const PAGE_SIZE = 12;
  let allRepos = [];
  let cachedLanguages = [];
  let visibleLimit = PAGE_SIZE;
  let hideForks = false;
  let loading = false;
  let lastDataSource = '';
  let lastFetchFailed = false;

  const repoDetailCache = new Map();
  let activeDrawerRepo = null;
  let activeReadmeMode = 'rendered';
  let activeReadmeMarkdown = '';
  let activeDrawerTrigger = null;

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

  function t(key, fallback) {
    const val = window.__portfolioI18n?.getLabel?.(key);
    return val !== undefined && val !== '' ? val : fallback;
  }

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

  function safeExternalUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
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
    if (mins < 60) return `${Math.max(1, mins)}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo`;
    return `${Math.floor(months / 12)}y`;
  }

  async function copyPlainText(text, btn, defaultLabel, copiedLabel) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (btn) {
      btn.textContent = copiedLabel;
      window.setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 1800);
    }
  }

  function populateLanguageFilter(languages) {
    if (!langSelect) return;
    cachedLanguages = Array.isArray(languages) ? languages : [];
    const prev = langSelect.value;
    langSelect.innerHTML = '';
    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = `${t('repoAllLanguages', 'All languages')} (${allRepos.length})`;
    langSelect.appendChild(allOpt);

    cachedLanguages.forEach((entry) => {
      const opt = document.createElement('option');
      opt.value = entry.name;
      opt.textContent = `${entry.name} (${entry.count})`;
      langSelect.appendChild(opt);
    });
    if (prev && Array.from(langSelect.options).some((o) => o.value === prev)) {
      langSelect.value = prev;
    }
  }

  function updateStatusText() {
    if (!statusEl) return;
    if (loading) {
      statusEl.textContent = t('repoSyncing', 'Syncing public repositories...');
      return;
    }
    if (lastFetchFailed) {
      statusEl.textContent = t('repoLoadError', 'Unable to load repositories right now.');
      return;
    }
    if (lastDataSource === 'github-api') {
      statusEl.textContent = t('repoSyncedLive', 'Synced live from GitHub');
    } else if (lastDataSource) {
      statusEl.textContent = t('repoSyncedProfile', 'Synced from public GitHub profile');
    }
  }

  function setDrawerReadmeMode(mode) {
    activeReadmeMode = mode === 'raw' ? 'raw' : 'rendered';
    if (drawerModeRenderedBtn) {
      drawerModeRenderedBtn.setAttribute(
        'aria-pressed',
        activeReadmeMode === 'rendered' ? 'true' : 'false'
      );
    }
    if (drawerModeRawBtn) {
      drawerModeRawBtn.setAttribute(
        'aria-pressed',
        activeReadmeMode === 'raw' ? 'true' : 'false'
      );
    }
    if (drawerReadmeEl) {
      drawerReadmeEl.classList.toggle('hidden', activeReadmeMode === 'raw');
    }
    if (drawerReadmeRawEl) {
      drawerReadmeRawEl.classList.toggle('hidden', activeReadmeMode !== 'raw');
    }
  }

  function renderDrawerLabels() {
    const statLbls = t('repoDrawerStats', ['Stars', 'Forks', 'Branch', 'Last Updated']);
    if (drawerStarsLbl && statLbls[0]) drawerStarsLbl.textContent = statLbls[0];
    if (drawerForksLbl && statLbls[1]) drawerForksLbl.textContent = statLbls[1];
    if (drawerBranchLbl && statLbls[2]) drawerBranchLbl.textContent = statLbls[2];
    if (drawerUpdatedLbl && statLbls[3]) drawerUpdatedLbl.textContent = statLbls[3];

    if (drawerForkEl) drawerForkEl.textContent = t('repoForkBadge', 'Fork');
    if (drawerModeRenderedBtn) {
      drawerModeRenderedBtn.textContent = t('repoDrawerRendered', 'Rendered README');
    }
    if (drawerModeRawBtn) {
      drawerModeRawBtn.textContent = t('repoDrawerRaw', 'Raw Markdown');
    }
    if (drawerCopyMdBtn) {
      const lbl = t('rawCopy', 'Copy Markdown');
      drawerCopyMdBtn.textContent = lbl;
      drawerCopyMdBtn.dataset.defaultLabel = lbl;
      drawerCopyMdBtn.dataset.copiedLabel = t('copied', 'Copied!');
    }
    if (drawerLiveLink) drawerLiveLink.textContent = t('liveDemo', 'Live Demo ↗');
    if (drawerGithubLink) {
      const dBtns = t('drawerBtns', {});
      drawerGithubLink.textContent = dBtns.repo || 'View on GitHub ↗';
    }
    if (drawerCopyUrlBtn) {
      const dBtns = t('drawerBtns', {});
      const lbl = dBtns.copyRepo || 'Copy Repo URL';
      drawerCopyUrlBtn.textContent = lbl;
      drawerCopyUrlBtn.dataset.defaultLabel = lbl;
      drawerCopyUrlBtn.dataset.copiedLabel = t('copied', 'Copied!');
    }
  }

  function applyRepoDetailsToDrawer(repo, details) {
    const merged = { ...(repo || {}), ...(details || {}) };
    activeDrawerRepo = merged;
    const readmeText = typeof merged.readme === 'string' ? merged.readme : '';
    activeReadmeMarkdown = readmeText;

    if (drawerTitleEl) drawerTitleEl.textContent = merged.name || 'Repository';
    if (drawerDescEl) {
      drawerDescEl.textContent = merged.description || t('repoNoDesc', 'Public GitHub repository.');
    }
    if (drawerLangEl) {
      if (merged.language) {
        drawerLangEl.textContent = merged.language;
        drawerLangEl.classList.remove('hidden');
      } else {
        drawerLangEl.classList.add('hidden');
      }
    }
    if (drawerForkEl) {
      drawerForkEl.classList.toggle('hidden', !merged.isFork);
    }
    if (drawerStarsEl) drawerStarsEl.textContent = String(merged.stars ?? 0);
    if (drawerForksEl) drawerForksEl.textContent = String(merged.forks ?? 0);
    if (drawerBranchEl) drawerBranchEl.textContent = merged.defaultBranch || 'main';
    if (drawerUpdatedEl) {
      drawerUpdatedEl.textContent = merged.updatedAt ? formatRelativeDate(merged.updatedAt) : '—';
    }

    if (drawerTopicsEl) {
      drawerTopicsEl.textContent = '';
      const topics = Array.isArray(merged.topics) ? merged.topics : [];
      if (topics.length) {
        drawerTopicsEl.classList.remove('hidden');
        topics.slice(0, 10).forEach((topic) => {
          const pill = document.createElement('span');
          pill.className = 'repo-topic-pill';
          pill.textContent = topic;
          drawerTopicsEl.appendChild(pill);
        });
      } else {
        drawerTopicsEl.classList.add('hidden');
      }
    }

    const safeLive = merged.homepage ? safeExternalUrl(merged.homepage) : '';
    if (drawerLiveLink) {
      if (safeLive) {
        drawerLiveLink.href = safeLive;
        drawerLiveLink.classList.remove('hidden');
      } else {
        drawerLiveLink.classList.add('hidden');
      }
    }

    const safeRepo = safeGitHubUrl(merged.url || `https://github.com/IsmayilOfficial/${encodeURIComponent(merged.name || '')}`);
    if (drawerGithubLink && safeRepo) {
      drawerGithubLink.href = safeRepo;
    }

    if (drawerReadmeRawEl) {
      drawerReadmeRawEl.textContent = readmeText || t('repoNoReadme', 'No README.md found in this repository.');
    }

    if (drawerReadmeEl) {
      if (readmeText && typeof window.renderSafeMarkdown === 'function') {
        const branch = merged.defaultBranch || 'main';
        window.renderSafeMarkdown(drawerReadmeEl, readmeText, {
          repoBaseUrl: safeRepo ? `${safeRepo}/blob/${branch}/` : '',
          rawBaseUrl: merged.name
            ? `https://raw.githubusercontent.com/IsmayilOfficial/${encodeURIComponent(merged.name)}/${encodeURIComponent(branch)}/`
            : '',
        });
      } else {
        drawerReadmeEl.textContent = '';
        const emptyEl = document.createElement('div');
        emptyEl.className = 'md-empty';
        emptyEl.textContent = t('repoNoReadme', 'No README.md found in this repository.');
        drawerReadmeEl.appendChild(emptyEl);
      }
    }

    if (drawerCopyMdBtn) {
      drawerCopyMdBtn.disabled = !readmeText;
    }
  }

  async function openRepoPreviewDrawer(repo, triggerBtn) {
    if (!drawerEl || !repo || !repo.name) return;
    activeDrawerTrigger = triggerBtn || null;
    activeDrawerRepo = repo;
    activeReadmeMarkdown = '';

    renderDrawerLabels();
    setDrawerReadmeMode('rendered');
    applyRepoDetailsToDrawer(repo, { readme: '' });

    if (drawerStatusEl) {
      drawerStatusEl.textContent = t('repoLoadingReadme', 'Fetching README.md from GitHub...');
      drawerStatusEl.classList.remove('hidden');
    }

    drawerEl.classList.remove('hidden');
    window.requestAnimationFrame(() => {
      drawerEl.classList.add('is-open');
    });
    if (drawerCloseBtn) {
      window.setTimeout(() => drawerCloseBtn.focus(), 40);
    }

    if (repoDetailCache.has(repo.name)) {
      const cached = repoDetailCache.get(repo.name);
      if (drawerStatusEl) drawerStatusEl.classList.add('hidden');
      if (activeDrawerRepo && activeDrawerRepo.name === repo.name) {
        applyRepoDetailsToDrawer(repo, cached);
      }
      return;
    }

    try {
      const res = await fetch(`/api/github-repo/${encodeURIComponent(repo.name)}/readme`);
      if (!res.ok) throw new Error('Failed to load README');
      const data = await res.json();
      repoDetailCache.set(repo.name, data);
      if (activeDrawerRepo && activeDrawerRepo.name === repo.name && !drawerEl.classList.contains('hidden')) {
        if (drawerStatusEl) drawerStatusEl.classList.add('hidden');
        applyRepoDetailsToDrawer(repo, data);
      }
    } catch {
      if (drawerStatusEl && activeDrawerRepo && activeDrawerRepo.name === repo.name) {
        drawerStatusEl.textContent = t(
          'repoReadmeError',
          'Could not fetch README.md right now. Open on GitHub to view files.'
        );
        drawerStatusEl.classList.remove('hidden');
      }
    }
  }

  function closeRepoPreviewDrawer() {
    if (!drawerEl || drawerEl.classList.contains('hidden')) return;
    drawerEl.classList.remove('is-open');
    window.setTimeout(() => {
      drawerEl.classList.add('hidden');
    }, 200);
    if (activeDrawerTrigger) activeDrawerTrigger.focus();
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
      if (filtered.length === allRepos.length) {
        countEl.textContent = `${allRepos.length} ${t('repoCountSuffix', 'repositories')}`;
      } else {
        const shownTpl = t('repoShownTpl', '{shown} of {total} shown');
        countEl.textContent = shownTpl
          .replace('{shown}', String(filtered.length))
          .replace('{total}', String(allRepos.length));
      }
    }

    if (slice.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'repo-explorer-empty';
      empty.textContent = loading
        ? t('repoLoadingList', 'Loading repositories...')
        : t('repoEmpty', 'No repositories match your current search or language filter.');
      container.appendChild(empty);
      if (showMoreBtn) showMoreBtn.classList.add('hidden');
      return;
    }

    const inspectLabel = t('repoInspectBtn', 'Inspect README');
    const updatedLabel = t('repoUpdatedPrefix', 'Updated');
    const forkBadgeLabel = t('repoForkBadge', 'Fork');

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
        forkLabel.textContent = forkBadgeLabel;
        top.appendChild(forkLabel);
      }

      card.appendChild(top);

      if (repo.description) {
        const desc = document.createElement('p');
        desc.className = 'repo-item-desc';
        desc.textContent = repo.description;
        card.appendChild(desc);
      }

      const footer = document.createElement('div');
      footer.className = 'repo-item-footer';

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
        upd.textContent = `${updatedLabel} ${rel}`;
        meta.appendChild(upd);
      }

      const inspectBtn = document.createElement('button');
      inspectBtn.type = 'button';
      inspectBtn.className = 'repo-item-inspect-btn';
      inspectBtn.dataset.inspectRepo = repo.name;
      inspectBtn.textContent = inspectLabel;
      inspectBtn.addEventListener('click', () => openRepoPreviewDrawer(repo, inspectBtn));

      footer.append(meta, inspectBtn);
      card.appendChild(footer);
      frag.appendChild(card);
    });

    container.appendChild(frag);

    if (showMoreBtn) {
      const remaining = filtered.length - slice.length;
      showMoreBtn.classList.toggle('hidden', remaining <= 0);
      if (remaining > 0) {
        const nextBatch = Math.min(PAGE_SIZE, remaining);
        const tpl = t('repoShowMoreTpl', 'Show {next} more ({remaining} remaining)');
        showMoreBtn.textContent = tpl
          .replace('{next}', String(nextBatch))
          .replace('{remaining}', String(remaining));
      }
    }
  }

  async function loadRepos(forceRefresh) {
    if (loading) return;
    loading = true;
    lastFetchFailed = false;
    updateStatusText();
    if (refreshBtn) refreshBtn.disabled = true;

    try {
      const url = forceRefresh ? '/api/github-repos?refresh=1' : '/api/github-repos';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Unable to load repositories');
      const data = await res.json();
      allRepos = Array.isArray(data.repos) ? data.repos : [];
      lastDataSource = data.source || 'github-profile';
      populateLanguageFilter(Array.isArray(data.languages) ? data.languages : []);
    } catch {
      lastFetchFailed = true;
    } finally {
      loading = false;
      updateStatusText();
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

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeRepoPreviewDrawer);
  if (drawerEl) {
    drawerEl.addEventListener('click', (e) => {
      if (e.target === drawerEl) closeRepoPreviewDrawer();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawerEl && !drawerEl.classList.contains('hidden')) {
      closeRepoPreviewDrawer();
    }
  });
  if (drawerModeRenderedBtn) {
    drawerModeRenderedBtn.addEventListener('click', () => setDrawerReadmeMode('rendered'));
  }
  if (drawerModeRawBtn) {
    drawerModeRawBtn.addEventListener('click', () => setDrawerReadmeMode('raw'));
  }
  if (drawerCopyMdBtn) {
    drawerCopyMdBtn.addEventListener('click', () => {
      if (!activeReadmeMarkdown) return;
      copyPlainText(
        activeReadmeMarkdown,
        drawerCopyMdBtn,
        drawerCopyMdBtn.dataset.defaultLabel || 'Copy Markdown',
        drawerCopyMdBtn.dataset.copiedLabel || 'Copied!'
      );
    });
  }
  if (drawerCopyUrlBtn) {
    drawerCopyUrlBtn.addEventListener('click', () => {
      const targetUrl =
        (activeDrawerRepo && activeDrawerRepo.url) ||
        (drawerGithubLink ? drawerGithubLink.href : '');
      if (!targetUrl) return;
      copyPlainText(
        targetUrl,
        drawerCopyUrlBtn,
        drawerCopyUrlBtn.dataset.defaultLabel || 'Copy Repo URL',
        drawerCopyUrlBtn.dataset.copiedLabel || 'Copied!'
      );
    });
  }

  window.addEventListener('portfolio:lang-change', () => {
    populateLanguageFilter(cachedLanguages);
    updateStatusText();
    renderRepos();
    if (drawerEl && !drawerEl.classList.contains('hidden')) {
      renderDrawerLabels();
    }
  });

  loadRepos(false);
})();
