(function () {
  const previewTab = document.getElementById('tab-preview');
  const rawTab = document.getElementById('tab-raw');
  const previewPanel = document.getElementById('panel-preview');
  const rawPanelWrap = document.getElementById('panel-raw-wrap');
  const rawPanel = document.getElementById('panel-raw');
  const rawModeSavedBtn = document.getElementById('raw-mode-saved');
  const rawModeSyncedBtn = document.getElementById('raw-mode-synced');
  const rawStatusNote = document.getElementById('raw-status-note');
  const rawCopyBtn = document.getElementById('raw-copy-btn');
  const rawDownloadBtn = document.getElementById('raw-download-btn');
  const rawContentCache = { saved: '', synced: '' };
  let activeRawMode = 'saved';

  const sectionNavEl = document.getElementById('section-nav');

  function updateRawModeUi() {
    if (rawModeSavedBtn) {
      rawModeSavedBtn.setAttribute('aria-pressed', activeRawMode === 'saved' ? 'true' : 'false');
    }
    if (rawModeSyncedBtn) {
      rawModeSyncedBtn.setAttribute('aria-pressed', activeRawMode === 'synced' ? 'true' : 'false');
    }
  }

  async function loadRawContent(mode, forceReload = false) {
    activeRawMode = mode === 'synced' ? 'synced' : 'saved';
    updateRawModeUi();
    if (!rawPanel) return;

    if (!forceReload && rawContentCache[activeRawMode]) {
      rawPanel.textContent = rawContentCache[activeRawMode];
      if (rawStatusNote) {
        rawStatusNote.textContent =
          activeRawMode === 'synced' ? 'Live GitHub snapshot' : 'Static file';
      }
      return;
    }

    if (rawStatusNote) {
      rawStatusNote.textContent =
        activeRawMode === 'synced' ? 'Syncing live data...' : 'Loading...';
    }
    rawPanel.textContent =
      activeRawMode === 'synced'
        ? 'Generating auto-synced README snapshot...'
        : 'Loading README.md...';

    try {
      const endpoint = activeRawMode === 'synced' ? '/api/readme-sync' : '/raw/readme';
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Failed to load README');
      const text = await res.text();
      rawContentCache[activeRawMode] = text;
      rawPanel.textContent = text;
      if (rawStatusNote) {
        rawStatusNote.textContent =
          activeRawMode === 'synced' ? 'Live GitHub snapshot' : 'Static file';
      }
    } catch {
      rawPanel.textContent =
        activeRawMode === 'synced'
          ? 'Unable to generate synced README right now.'
          : 'Unable to load README.md.';
      if (rawStatusNote) {
        rawStatusNote.textContent = 'Unavailable';
      }
    }
  }

  async function showRaw() {
    previewTab.setAttribute('aria-selected', 'false');
    rawTab.setAttribute('aria-selected', 'true');
    previewPanel.classList.add('hidden');
    if (rawPanelWrap) rawPanelWrap.classList.remove('hidden');
    if (sectionNavEl) sectionNavEl.classList.add('hidden');
    await loadRawContent(activeRawMode, activeRawMode === 'synced');
  }

  function showPreview() {
    previewTab.setAttribute('aria-selected', 'true');
    rawTab.setAttribute('aria-selected', 'false');
    previewPanel.classList.remove('hidden');
    if (rawPanelWrap) rawPanelWrap.classList.add('hidden');
    if (sectionNavEl) sectionNavEl.classList.remove('hidden');
  }

  previewTab.addEventListener('click', showPreview);
  rawTab.addEventListener('click', showRaw);

  if (rawModeSavedBtn) {
    rawModeSavedBtn.addEventListener('click', () => loadRawContent('saved'));
  }
  if (rawModeSyncedBtn) {
    rawModeSyncedBtn.addEventListener('click', () => loadRawContent('synced', true));
  }
  if (rawCopyBtn) {
    rawCopyBtn.addEventListener('click', () => {
      if (rawPanel && rawPanel.textContent) {
        const defaultLabel = rawCopyBtn.dataset.defaultLabel || rawCopyBtn.textContent || 'Copy Markdown';
        const copiedLabel = rawCopyBtn.dataset.copiedLabel || 'Copied!';
        copyText(rawPanel.textContent, rawCopyBtn, defaultLabel, copiedLabel);
      }
    });
  }
  if (rawDownloadBtn) {
    rawDownloadBtn.addEventListener('click', () => {
      if (!rawPanel || !rawPanel.textContent) return;
      const blob = new Blob([rawPanel.textContent], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeRawMode === 'synced' ? 'README.synced.md' : 'README.md';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  const LANG_COLORS = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    'Jupyter Notebook': '#da5b0b',
    Kotlin: '#a97bff',
    Swift: '#f05138',
    Java: '#b07219',
    Dart: '#00b4ab',
    Python: '#3572a5',
    Vue: '#41b883',
    HTML: '#e34c26',
    CSS: '#563d7c',
    SCSS: '#c6538c',
    EJS: '#a91e50',
    C: '#555555',
    'C#': '#178600',
    'C++': '#f34b7d',
    Shell: '#89e051',
    Go: '#00add8',
    Rust: '#dea584',
  };

  const LANG_CATEGORIES = {
    web: new Set(['TypeScript', 'JavaScript', 'HTML', 'CSS', 'SCSS', 'Vue', 'Svelte', 'EJS', 'PHP']),
    mobile: new Set(['Swift', 'Kotlin', 'Java', 'Dart', 'Objective-C']),
    data: new Set(['Jupyter Notebook', 'Python', 'C', 'C#', 'C++', 'Go', 'Rust', 'Shell']),
  };

  const LANG_CATEGORY_LABELS = {
    all: 'All categories',
    web: 'Web',
    mobile: 'Mobile',
    data: 'Data & Systems',
  };

  let cachedAllLanguages = [
    { name: 'TypeScript', count: 36, percent: 26.9 },
    { name: 'Jupyter Notebook', count: 25, percent: 18.7 },
    { name: 'JavaScript', count: 22, percent: 16.4 },
    { name: 'Kotlin', count: 12, percent: 9.0 },
    { name: 'Swift', count: 10, percent: 7.5 },
    { name: 'Java', count: 8, percent: 6.0 },
    { name: 'CSS', count: 5, percent: 3.7 },
    { name: 'HTML', count: 4, percent: 3.0 },
    { name: 'Vue', count: 4, percent: 3.0 },
    { name: 'Dart', count: 2, percent: 1.5 },
    { name: 'Python', count: 2, percent: 1.5 },
    { name: 'C', count: 2, percent: 1.5 },
  ];

  const langCategorySelect = document.getElementById('lang-category-filter');

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatShortDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `${MONTHS[m - 1]} ${d}, ${y}`;
  }

  function formatCompactRange(start, end) {
    if (!start || !end) return '—';
    const [sy, sm, sd] = start.split('-').map(Number);
    const [ey, em, ed] = end.split('-').map(Number);
    if (sy === ey) {
      return `${MONTHS[sm - 1]} ${sd} – ${MONTHS[em - 1]} ${ed}`;
    }
    return `${MONTHS[sm - 1]} ${sd}, ${sy} – ${MONTHS[em - 1]} ${ed}, ${ey}`;
  }

  function renderLanguages(languagesList, category = 'all') {
    const barEl = document.getElementById('lang-bar');
    const legendEl = document.getElementById('lang-legend');
    const summaryEl = document.getElementById('lang-filter-summary');
    if (!barEl || !legendEl || !Array.isArray(languagesList)) return;

    const allowed = LANG_CATEGORIES[category];
    const filtered = allowed
      ? languagesList.filter((l) => allowed.has(l.name))
      : languagesList;
    const display = (category === 'all' ? filtered.slice(0, 5) : filtered.slice(0, 6));

    barEl.innerHTML = '';
    legendEl.innerHTML = '';

    if (!display.length) {
      if (summaryEl) {
        summaryEl.textContent = `${LANG_CATEGORY_LABELS[category] || 'Filtered'} · 0 repos`;
      }
      const emptyNote = document.createElement('span');
      emptyNote.textContent = 'No repositories matched this language category.';
      legendEl.appendChild(emptyNote);
      return;
    }

    const totalCount = filtered.reduce((sum, l) => sum + (l.count || 0), 0);
    const displayCount = display.reduce((sum, l) => sum + (l.count || 0), 0);
    const useCountBasis = displayCount > 0;
    const denom = useCountBasis
      ? displayCount
      : display.reduce((sum, l) => sum + (l.percent || 0), 0) || 100;

    if (summaryEl) {
      const label = LANG_CATEGORY_LABELS[category] || 'Filtered';
      summaryEl.textContent = totalCount > 0 ? `${label} · ${totalCount} repos` : label;
    }

    for (const lang of display) {
      const color = LANG_COLORS[lang.name] || '#8b949e';
      const rawShare = useCountBasis
        ? ((lang.count || 0) / denom) * 100
        : ((lang.percent || 0) / denom) * 100;
      const sharePct = Math.round(rawShare * 10) / 10;

      const seg = document.createElement('span');
      seg.className = 'lang-segment';
      seg.style.width = `${rawShare}%`;
      seg.style.backgroundColor = color;
      seg.title = lang.count
        ? `${lang.name}: ${sharePct}% (${lang.count} repos)`
        : `${lang.name}: ${sharePct}%`;
      barEl.appendChild(seg);

      const item = document.createElement('span');
      item.className = 'lang-item';

      const dot = document.createElement('span');
      dot.className = 'lang-dot';
      dot.style.backgroundColor = color;

      const name = document.createElement('span');
      name.className = 'lang-name';
      name.textContent = lang.name;

      const pct = document.createElement('span');
      pct.textContent = `${sharePct}%`;

      item.append(dot, name, pct);
      legendEl.appendChild(item);
    }
  }

  renderLanguages(cachedAllLanguages, langCategorySelect ? langCategorySelect.value : 'all');

  if (langCategorySelect) {
    langCategorySelect.addEventListener('change', () => {
      renderLanguages(cachedAllLanguages, langCategorySelect.value || 'all');
    });
  }

  function renderContributionGraph(days) {
    const weeksEl = document.getElementById('contrib-weeks');
    const monthsEl = document.getElementById('contrib-months');
    const hoverNote = document.getElementById('contrib-hover-note');
    if (!weeksEl || !monthsEl || !Array.isArray(days) || !days.length) return;

    weeksEl.innerHTML = '';
    monthsEl.innerHTML = '';

    const firstDate = new Date(`${days[0].date}T00:00:00Z`);
    const leadingPad = firstDate.getUTCDay();
    const padded = [
      ...Array.from({ length: leadingPad }, () => null),
      ...days,
    ];

    const weeks = [];
    for (let i = 0; i < padded.length; i += 7) {
      weeks.push(padded.slice(i, i + 7));
    }

    let lastLabeledMonth = -1;
    weeks.forEach((week, weekIndex) => {
      const firstRealDay = week.find(Boolean);
      if (firstRealDay) {
        const monthIndex = Number(firstRealDay.date.split('-')[1]) - 1;
        if (monthIndex !== lastLabeledMonth && weekIndex < weeks.length - 1) {
          const label = document.createElement('span');
          label.className = 'contrib-month-label';
          label.style.gridColumnStart = String(weekIndex + 1);
          label.textContent = MONTHS[monthIndex];
          monthsEl.appendChild(label);
          lastLabeledMonth = monthIndex;
        }
      }

      const weekCol = document.createElement('div');
      weekCol.className = 'contrib-week';
      weekCol.setAttribute('role', 'row');

      for (let dayIdx = 0; dayIdx < 7; dayIdx += 1) {
        const entry = week[dayIdx];
        if (!entry) {
          const spacer = document.createElement('span');
          spacer.setAttribute('aria-hidden', 'true');
          weekCol.appendChild(spacer);
          continue;
        }

        const cell = document.createElement('span');
        cell.className = 'contrib-cell';
        cell.dataset.level = String(entry.level);
        cell.tabIndex = 0;
        const countLabel =
          entry.count === 1
            ? '1 contribution'
            : `${entry.count} contributions`;
        const fullTip = `${countLabel} on ${formatShortDate(entry.date)}`;
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', fullTip);
        cell.title = fullTip;

        const announce = () => {
          if (hoverNote) hoverNote.textContent = fullTip;
        };
        cell.addEventListener('mouseenter', announce);
        cell.addEventListener('focus', announce);

        weekCol.appendChild(cell);
      }

      weeksEl.appendChild(weekCol);
    });
  }

  async function loadGitHubStats() {
    try {
      const res = await fetch('/api/github-stats');
      if (!res.ok) return;
      const data = await res.json();

      const reposEl = document.getElementById('stat-repos');
      const starsEl = document.getElementById('stat-stars');
      const followersEl = document.getElementById('stat-followers');
      const totalEl = document.getElementById('streak-total');
      const totalRangeEl = document.getElementById('streak-total-range');
      const currentEl = document.getElementById('streak-current');
      const currentRangeEl = document.getElementById('streak-current-range');
      const longestEl = document.getElementById('streak-longest');
      const longestRangeEl = document.getElementById('streak-longest-range');
      const totalHeadingEl = document.getElementById('contrib-total-heading');

      if (reposEl) reposEl.textContent = String(data.publicRepos ?? 0);
      if (starsEl) starsEl.textContent = String(data.totalStars ?? 0);
      if (followersEl) followersEl.textContent = String(data.followers ?? 0);
      if (totalEl) totalEl.textContent = Number(data.totalContributions ?? 0).toLocaleString();

      const tipRepos = document.getElementById('gh-tip-repos');
      const tipStars = document.getElementById('gh-tip-stars');
      const tipContribs = document.getElementById('gh-tip-contribs');
      const tipStreak = document.getElementById('gh-tip-streak');
      const tipLang = document.getElementById('gh-tip-lang');
      if (tipRepos) tipRepos.textContent = String(data.publicRepos ?? 0);
      if (tipStars) tipStars.textContent = String(data.totalStars ?? 0);
      if (tipContribs) {
        tipContribs.textContent = Number(data.totalContributions ?? 0).toLocaleString();
      }
      if (tipStreak) tipStreak.textContent = `${data.currentStreak ?? 0}d`;
      if (tipLang) {
        const topLang = Array.isArray(data.topLanguages) && data.topLanguages[0];
        tipLang.textContent = topLang && topLang.name ? topLang.name : 'GitHub';
      }
      if (totalHeadingEl) {
        totalHeadingEl.textContent = `${Number(data.totalContributions ?? 0).toLocaleString()} contributions in the last year`;
      }
      if (totalRangeEl && Array.isArray(data.days) && data.days.length) {
        totalRangeEl.textContent = formatCompactRange(
          data.days[0].date,
          data.days[data.days.length - 1].date
        );
      }
      if (currentEl) currentEl.textContent = `${data.currentStreak ?? 0}`;
      if (currentRangeEl) {
        currentRangeEl.textContent = data.currentStreak
          ? formatCompactRange(data.currentStart, data.currentEnd)
          : 'No active streak';
      }
      if (longestEl) longestEl.textContent = `${data.longestStreak ?? 0}d`;
      if (longestRangeEl) {
        longestRangeEl.textContent = data.longestStreak
          ? formatCompactRange(data.longestStart, data.longestEnd)
          : '—';
      }

      const incomingLanguages =
        Array.isArray(data.allLanguages) && data.allLanguages.length
          ? data.allLanguages
          : data.topLanguages;
      if (Array.isArray(incomingLanguages) && incomingLanguages.length) {
        cachedAllLanguages = incomingLanguages;
      }
      renderLanguages(
        cachedAllLanguages,
        langCategorySelect ? langCategorySelect.value : 'all'
      );
      renderContributionGraph(data.days);
    } catch {
      // Keep default summary numbers if offline
    }
  }

  loadGitHubStats();

  const activityListEl = document.getElementById('activity-list');
  const activityLoadingEl = document.getElementById('activity-loading');
  const activityEmptyEl = document.getElementById('activity-empty');
  const activityMetaEl = document.getElementById('activity-meta');
  const activityToggleBtn = document.getElementById('activity-toggle-btn');
  const activityRefreshBtn = document.getElementById('activity-refresh-btn');
  const activityFilterBtns = document.querySelectorAll('.activity-filter-btn');
  let allActivityEvents = [];
  let activeActivityFilter = 'all';
  let activityExpanded = false;
  const INITIAL_ACTIVITY_LIMIT = 8;

  function formatRelativeTime(iso) {
    const ts = Date.parse(iso);
    if (Number.isNaN(ts)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 14) return `${diffDay}d ago`;
    const d = new Date(ts);
    return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  }

  function createActivityIcon(kind) {
    const wrap = document.createElement('span');
    const variant = kind === 'push' ? 'push' : kind === 'pr' ? 'pr' : 'repo';
    wrap.className = `activity-icon activity-icon--${variant}`;
    wrap.setAttribute('aria-hidden', 'true');

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');

    if (kind === 'push') {
      path.setAttribute(
        'd',
        'M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z'
      );
    } else if (kind === 'pr') {
      path.setAttribute(
        'd',
        'M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z'
      );
    } else {
      path.setAttribute(
        'd',
        'M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8Z'
      );
    }

    svg.appendChild(path);
    wrap.appendChild(svg);
    return wrap;
  }

  function renderActivityFeed() {
    if (!activityListEl || !activityEmptyEl || !activityLoadingEl) return;
    activityLoadingEl.classList.add('hidden');

    const filtered = allActivityEvents.filter((ev) => {
      if (activeActivityFilter === 'all') return true;
      return ev.kind === activeActivityFilter;
    });

    activityListEl.innerHTML = '';

    if (!filtered.length) {
      activityListEl.classList.add('hidden');
      activityEmptyEl.classList.remove('hidden');
      if (activityToggleBtn) activityToggleBtn.classList.add('hidden');
      if (activityMetaEl) {
        activityMetaEl.textContent = `0 matching events · ${allActivityEvents.length} recent public events loaded`;
      }
      return;
    }

    activityEmptyEl.classList.add('hidden');
    activityListEl.classList.remove('hidden');

    const limit = activityExpanded ? filtered.length : INITIAL_ACTIVITY_LIMIT;
    const visibleItems = filtered.slice(0, limit);

    for (const ev of visibleItems) {
      const li = document.createElement('li');
      li.className = 'activity-item';

      const icon = createActivityIcon(ev.kind);
      const main = document.createElement('div');
      main.className = 'activity-main';

      const top = document.createElement('div');
      top.className = 'activity-top';

      const headline = document.createElement('div');
      headline.className = 'activity-headline';

      const actionSpan = document.createElement('span');
      if (ev.kind === 'push' && ev.branch && ev.summary.includes(`to ${ev.branch}`)) {
        const prefix = ev.summary.slice(0, ev.summary.lastIndexOf(ev.branch));
        actionSpan.append(document.createTextNode(`${prefix}`));
        const branchEl = document.createElement('span');
        branchEl.className = 'activity-branch';
        branchEl.textContent = ev.branch;
        actionSpan.append(branchEl, document.createTextNode(' in '));
      } else {
        actionSpan.textContent = `${ev.summary} · `;
      }

      const repoLink = document.createElement('a');
      repoLink.className = 'activity-repo-link';
      repoLink.href = ev.repoUrl || 'https://github.com/IsmayilOfficial';
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = ev.repo || 'IsmayilOfficial';

      headline.append(actionSpan, repoLink);

      const timeEl = document.createElement('time');
      timeEl.className = 'activity-time';
      timeEl.dateTime = ev.publishedAt || '';
      timeEl.title = ev.publishedAt ? new Date(ev.publishedAt).toUTCString() : '';
      timeEl.textContent = formatRelativeTime(ev.publishedAt);

      top.append(headline, timeEl);
      main.appendChild(top);

      if (Array.isArray(ev.commits) && ev.commits.length) {
        const commitUl = document.createElement('ul');
        commitUl.className = 'activity-commits';
        for (const c of ev.commits) {
          const cLi = document.createElement('li');
          cLi.className = 'activity-commit-row';

          const shaLink = document.createElement('a');
          shaLink.className = 'activity-commit-sha';
          shaLink.href = c.url || ev.url || ev.repoUrl;
          shaLink.target = '_blank';
          shaLink.rel = 'noopener noreferrer';
          shaLink.textContent = c.sha || 'commit';

          const msgSpan = document.createElement('span');
          msgSpan.className = 'activity-commit-msg';
          msgSpan.textContent = c.message || '';
          msgSpan.title = c.message || '';

          cLi.append(shaLink, msgSpan);
          commitUl.appendChild(cLi);
        }
        main.appendChild(commitUl);
      } else if (ev.repoDescription) {
        const descEl = document.createElement('p');
        descEl.className = 'activity-repo-desc';
        descEl.textContent = ev.repoDescription;
        main.appendChild(descEl);
      }

      li.append(icon, main);
      activityListEl.appendChild(li);
    }

    if (activityToggleBtn) {
      if (filtered.length > INITIAL_ACTIVITY_LIMIT) {
        activityToggleBtn.classList.remove('hidden');
        activityToggleBtn.textContent = activityExpanded
          ? 'Show fewer'
          : `Show more (${filtered.length - INITIAL_ACTIVITY_LIMIT} more)`;
      } else {
        activityToggleBtn.classList.add('hidden');
      }
    }

    if (activityMetaEl) {
      activityMetaEl.textContent = `Showing ${visibleItems.length} of ${filtered.length} public events`;
    }
  }

  async function loadGitHubActivity(forceRefresh = false) {
    if (activityRefreshBtn) {
      activityRefreshBtn.disabled = true;
    }
    try {
      const url = forceRefresh ? '/api/github-activity?refresh=1' : '/api/github-activity';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      allActivityEvents = Array.isArray(data.events) ? data.events : [];
      renderActivityFeed();
    } catch {
      if (activityLoadingEl) {
        activityLoadingEl.classList.remove('hidden');
        activityLoadingEl.textContent =
          'Unable to load recent public events right now. Visit github.com/IsmayilOfficial to view live activity.';
      }
    } finally {
      if (activityRefreshBtn) {
        activityRefreshBtn.disabled = false;
      }
    }
  }

  activityFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeActivityFilter = btn.dataset.activityFilter || 'all';
      activityExpanded = false;
      activityFilterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      renderActivityFeed();
    });
  });

  if (activityToggleBtn) {
    activityToggleBtn.addEventListener('click', () => {
      activityExpanded = !activityExpanded;
      renderActivityFeed();
    });
  }

  if (activityRefreshBtn) {
    activityRefreshBtn.addEventListener('click', () => {
      loadGitHubActivity(true);
    });
  }

  loadGitHubActivity(false);

  const filterButtons = document.querySelectorAll('.project-filter-btn[data-filter]');
  const projectCards = document.querySelectorAll('#projects-grid .project-card');
  const projectSearchInput = document.getElementById('project-search');
  const projectSearchClear = document.getElementById('project-search-clear');
  const projectSearchCount = document.getElementById('project-search-count');
  const projectsEmpty = document.getElementById('projects-empty');
  const projectsEmptyReset = document.getElementById('projects-empty-reset');
  let activeCategory = 'all';

  let currentOpenProjectId = '';

  function syncShareUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qVal = (projectSearchInput ? projectSearchInput.value : '').trim();

      if (activeCategory && activeCategory !== 'all') {
        params.set('category', activeCategory);
      } else {
        params.delete('category');
      }

      if (qVal) {
        params.set('q', qVal);
      } else {
        params.delete('q');
      }

      if (currentOpenProjectId) {
        params.set('project', currentOpenProjectId);
      } else {
        params.delete('project');
      }

      const qs = params.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash || ''}`;
      history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history errors in restricted contexts
    }
  }

  function applyProjectFilters(skipUrlSync = false) {
    const query = (projectSearchInput ? projectSearchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    if (projectSearchClear) {
      projectSearchClear.classList.toggle('hidden', query.length === 0);
    }

    projectCards.forEach((card) => {
      const matchesCategory =
        activeCategory === 'all' || card.dataset.category === activeCategory;
      const titleText = (
        card.querySelector('.project-title-link')?.textContent || ''
      ).toLowerCase();
      const techText = Array.from(card.querySelectorAll('.tech-badge'))
        .map((el) => el.textContent.trim().toLowerCase())
        .join(' ');
      const matchesSearch =
        query.length === 0 || titleText.includes(query) || techText.includes(query);

      const isVisible = matchesCategory && matchesSearch;
      card.classList.toggle('hidden', !isVisible);
      if (isVisible) visibleCount += 1;
    });

    if (projectSearchCount) {
      if (visibleCount === projectCards.length && query.length === 0 && activeCategory === 'all') {
        projectSearchCount.textContent = `${projectCards.length} projects`;
      } else {
        projectSearchCount.textContent = `${visibleCount} of ${projectCards.length} shown`;
      }
    }

    if (projectsEmpty) {
      projectsEmpty.classList.toggle('hidden', visibleCount > 0);
    }

    if (!skipUrlSync) {
      syncShareUrl();
    }

    window.dispatchEvent(
      new CustomEvent('projects-chart:update', {
        detail: {
          filterState: { activeCategory, query },
        },
      })
    );
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applyProjectFilters();
    });
  });

  if (projectSearchInput) {
    projectSearchInput.addEventListener('input', applyProjectFilters);
    projectSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && projectSearchInput.value) {
        projectSearchInput.value = '';
        applyProjectFilters();
      }
    });
  }

  if (projectSearchClear && projectSearchInput) {
    projectSearchClear.addEventListener('click', () => {
      projectSearchInput.value = '';
      projectSearchInput.focus();
      applyProjectFilters();
    });
  }

  if (projectsEmptyReset) {
    projectsEmptyReset.addEventListener('click', () => {
      activeCategory = 'all';
      if (projectSearchInput) projectSearchInput.value = '';
      filterButtons.forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.filter === 'all' ? 'true' : 'false');
      });
      applyProjectFilters();
    });
  }

  const skillsGrid = document.querySelector('.skills-grid');
  const skillCards = document.querySelectorAll('.skills-grid .skill-card');
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (skillsGrid && skillCards.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
    skillsGrid.classList.add('js-scroll-animate');
    const markSettled = (card) => {
      if (card.classList.contains('is-settled')) return;
      const onEnd = (event) => {
        if (event.target === card && event.propertyName === 'opacity') {
          card.classList.add('is-settled');
          card.removeEventListener('transitionend', onEnd);
        }
      };
      card.addEventListener('transitionend', onEnd);
      window.setTimeout(() => {
        card.classList.add('is-settled');
        card.removeEventListener('transitionend', onEnd);
      }, 900);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            requestAnimationFrame(() => {
              entry.target.classList.add('is-visible');
              markSettled(entry.target);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' }
    );

    skillCards.forEach((card) => observer.observe(card));
  }

  if (previewPanel && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = [];
    const registerReveal = (els, getDelay) => {
      els.forEach((el, idx) => {
        el.classList.add('scroll-reveal-item');
        if (typeof getDelay === 'function') {
          el.style.setProperty('--reveal-delay', `${getDelay(idx)}ms`);
        }
        revealTargets.push(el);
      });
    };

    registerReveal(
      previewPanel.querySelectorAll(':scope > section > h2, :scope > section > .section-header-row'),
      () => 0
    );
    registerReveal(previewPanel.querySelectorAll('.projects-grid .project-card'), (i) => (i % 2) * 70);
    registerReveal(previewPanel.querySelectorAll('#timeline-list .timeline-item'), (i) => (i % 2) * 65);
    registerReveal(previewPanel.querySelectorAll('.testimonials-viewport'), () => 0);
    registerReveal(previewPanel.querySelectorAll('#certs-grid .cert-badge-card'), (i) => (i % 2) * 70);
    registerReveal(previewPanel.querySelectorAll('.github-grid .gh-card'), (i) => (i % 2) * 70);
    registerReveal(previewPanel.querySelectorAll('.contrib-card, .activity-card'), () => 0);

    if (revealTargets.length) {
      previewPanel.classList.add('js-scroll-reveal');
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const isVisibleLayout = entry.boundingClientRect.height > 0;
            const alreadyScrolledPast =
              isVisibleLayout &&
              !previewPanel.classList.contains('hidden') &&
              entry.boundingClientRect.bottom < 0;

            if (entry.isIntersecting || alreadyScrolledPast) {
              requestAnimationFrame(() => {
                entry.target.classList.add('is-visible');
              });
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    }
  }

  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleLabel = document.getElementById('theme-toggle-label');

  function syncThemeButton() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  syncThemeButton();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const nextTheme = isDark ? 'light' : 'dark';
      if (nextTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('theme', nextTheme);
      } catch {}
      syncThemeButton();
    });
  }

  const copyBioBtn = document.getElementById('copy-bio-btn');
  const copyBioLabel = document.getElementById('copy-bio-label');
  const copyBioIcon = document.getElementById('copy-bio-icon');
  const copyBioCheck = document.getElementById('copy-bio-check');
  const DEFAULT_BIO_TEXT =
    "I am a mobile developer with experience in the web application creation. I had contact with various technologies, such as Photoshop, Adobe XD, Figma, UI / UX, HTML, CSS, TypeScript, React Native, Node, React, with specialized full stack web training, but what really motivates me is mobile development with Flutter and Swift. Take a look at some of my projects!";

  if (copyBioBtn) {
    copyBioBtn.addEventListener('click', async () => {
      const bioEl = document.getElementById('profile-bio-text');
      const bioText = (bioEl ? bioEl.textContent : DEFAULT_BIO_TEXT)
        .replace(/\s+/g, ' ')
        .trim();

      await copyText(bioText, null, '', '');
      copyBioBtn.classList.add('is-copied');
      if (copyBioLabel) copyBioLabel.textContent = 'Copied!';
      if (copyBioIcon) copyBioIcon.classList.add('hidden');
      if (copyBioCheck) copyBioCheck.classList.remove('hidden');
      copyBioBtn.setAttribute('aria-label', 'Professional bio copied to clipboard');

      setTimeout(() => {
        copyBioBtn.classList.remove('is-copied');
        if (copyBioLabel) copyBioLabel.textContent = 'Copy Bio';
        if (copyBioIcon) copyBioIcon.classList.remove('hidden');
        if (copyBioCheck) copyBioCheck.classList.add('hidden');
        copyBioBtn.setAttribute('aria-label', 'Copy short professional bio to clipboard');
      }, 2000);
    });
  }

  const profileTitleTextEl = document.getElementById('profile-title-text');
  const profileTitleCaretEl = document.getElementById('profile-title-caret');
  if (profileTitleTextEl && !prefersReducedMotion) {
    const fullTitle = profileTitleTextEl.textContent || 'Ismayil Tahmazov';
    profileTitleTextEl.textContent = '';
    if (profileTitleCaretEl) {
      profileTitleCaretEl.classList.remove('hidden');
    }
    let charIdx = 0;
    const stepMs = 46;
    const typeNext = () => {
      charIdx += 1;
      profileTitleTextEl.textContent = fullTitle.slice(0, charIdx);
      if (charIdx < fullTitle.length) {
        setTimeout(typeNext, stepMs);
      } else if (profileTitleCaretEl) {
        profileTitleCaretEl.classList.add('is-done');
      }
    };
    setTimeout(typeNext, 90);
  }

  const gmailBadge = document.getElementById('gmail-badge');
  const contactModal = document.getElementById('contact-modal');
  const contactModalClose = document.getElementById('contact-modal-close');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyDetailsBtn = document.getElementById('copy-details-btn');
  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  const contactSubmitBtn = document.getElementById('contact-submit-btn');
  const contactNameInput = document.getElementById('contact-name');
  const contactEmailInput = document.getElementById('contact-email');
  const contactSubjectInput = document.getElementById('contact-subject');
  const contactMessageInput = document.getElementById('contact-message');
  const mailtoFallbackLink = document.getElementById('mailto-fallback-link');
  const EMAIL_ADDRESS = 'tahmazov.ismayil@gmail.com';

  function updateMailtoHref() {
    if (!mailtoFallbackLink) return;
    const subject = (contactSubjectInput?.value || '').trim();
    const body = (contactMessageInput?.value || '').trim();
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
    if (body) params.set('body', body);
    const qs = params.toString();
    mailtoFallbackLink.href = qs ? `mailto:${EMAIL_ADDRESS}?${qs}` : `mailto:${EMAIL_ADDRESS}`;
  }

  function setContactStatus(kind, text) {
    if (!contactStatus) return;
    contactStatus.className = `contact-status ${kind === 'error' ? 'contact-status--error' : 'contact-status--success'}`;
    contactStatus.textContent = text;
  }

  function openContactModal() {
    if (!contactModal) return;
    if (contactStatus) {
      contactStatus.className = 'contact-status hidden';
      contactStatus.textContent = '';
    }
    contactModal.classList.remove('hidden');
    requestAnimationFrame(() => {
      contactModal.classList.add('is-open');
    });
    if (contactNameInput) {
      setTimeout(() => contactNameInput.focus(), 40);
    }
  }

  function closeContactModal() {
    if (!contactModal || contactModal.classList.contains('hidden')) return;
    contactModal.classList.remove('is-open');
    setTimeout(() => {
      contactModal.classList.add('hidden');
    }, 180);
    if (gmailBadge) gmailBadge.focus();
  }

  async function copyText(text, btn, defaultLabel, copiedLabel) {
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
      setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 1800);
    }
  }

  if (gmailBadge) {
    gmailBadge.addEventListener('click', (e) => {
      e.preventDefault();
      openContactModal();
    });
  }

  if (contactModalClose) {
    contactModalClose.addEventListener('click', closeContactModal);
  }

  if (contactModal) {
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) {
        closeContactModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactModal && !contactModal.classList.contains('hidden')) {
      closeContactModal();
    }
  });

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      copyText(EMAIL_ADDRESS, copyEmailBtn, 'Copy email', 'Copied!');
    });
  }

  const modalTabMessage = document.getElementById('modal-tab-message');
  const modalTabQr = document.getElementById('modal-tab-qr');
  const modalPanelMessage = document.getElementById('modal-panel-message');
  const modalPanelQr = document.getElementById('modal-panel-qr');
  const qrFormatBtns = document.querySelectorAll('.qr-format-btn');
  const contactQrFrame = document.getElementById('contact-qr-frame');
  const contactQrCaption = document.getElementById('contact-qr-caption');
  const qrDownloadPng = document.getElementById('qr-download-png');
  const qrCopyDetailsBtn = document.getElementById('qr-copy-details-btn');
  const qrVcardRows = document.querySelectorAll('.qr-vcard-only');
  const qrClientCache = new Map();
  let activeQrFormat = 'vcard';

  const FULL_CONTACT_DETAILS = [
    'Ismayil Tahmazov',
    'Role: Mobile & Full-Stack Web Developer',
    `Email: ${EMAIL_ADDRESS}`,
    'GitHub: https://github.com/IsmayilOfficial',
    'LinkedIn: https://www.linkedin.com/in/ismayil-tahmazov-3bab17141/',
  ].join('\n');

  function renderQrSvg(svgMarkup, format) {
    if (!contactQrFrame) return;
    contactQrFrame.textContent = '';
    const parsed = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
    const svgEl = parsed.querySelector('svg');
    if (svgEl) {
      svgEl.setAttribute('role', 'img');
      svgEl.setAttribute(
        'aria-label',
        format === 'email'
          ? 'QR code for tahmazov.ismayil@gmail.com'
          : 'QR code containing Ismayil Tahmazov contact vCard'
      );
      contactQrFrame.appendChild(document.importNode(svgEl, true));
    } else {
      const fallback = document.createElement('span');
      fallback.className = 'qr-loading';
      fallback.textContent = 'Unable to render QR code.';
      contactQrFrame.appendChild(fallback);
    }
  }

  async function loadContactQr(format) {
    const normalized = format === 'email' ? 'email' : 'vcard';
    activeQrFormat = normalized;

    qrFormatBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.qrFormat === normalized ? 'true' : 'false');
    });

    qrVcardRows.forEach((row) => {
      row.classList.toggle('hidden', normalized === 'email');
    });

    if (contactQrCaption) {
      contactQrCaption.textContent =
        normalized === 'email'
          ? 'Scan to open a new email addressed to tahmazov.ismayil@gmail.com.'
          : "Scan with your phone camera to save Ismayil Tahmazov's full contact card.";
    }

    if (qrDownloadPng) {
      qrDownloadPng.href = `/api/contact-qr?format=${normalized}&download=1`;
      qrDownloadPng.download =
        normalized === 'email'
          ? 'ismayil-tahmazov-email-qr.png'
          : 'ismayil-tahmazov-contact-qr.png';
    }

    if (qrClientCache.has(normalized)) {
      renderQrSvg(qrClientCache.get(normalized), normalized);
      return;
    }

    if (contactQrFrame) {
      contactQrFrame.textContent = '';
      const loading = document.createElement('span');
      loading.className = 'qr-loading';
      loading.textContent = 'Generating QR code...';
      contactQrFrame.appendChild(loading);
    }

    try {
      const res = await fetch(`/api/contact-qr?format=${normalized}`);
      if (!res.ok) throw new Error('QR generation failed');
      const data = await res.json();
      if (typeof data.svg === 'string' && data.svg.includes('<svg')) {
        qrClientCache.set(normalized, data.svg);
        if (activeQrFormat === normalized) {
          renderQrSvg(data.svg, normalized);
        }
      } else {
        throw new Error('Invalid QR SVG');
      }
    } catch {
      if (contactQrFrame && activeQrFormat === normalized) {
        contactQrFrame.textContent = '';
        const errEl = document.createElement('span');
        errEl.className = 'qr-loading';
        errEl.textContent = 'Unable to load QR code right now.';
        contactQrFrame.appendChild(errEl);
      }
    }
  }

  function setModalTab(tab) {
    const isQr = tab === 'qr';
    if (modalTabMessage) modalTabMessage.setAttribute('aria-selected', isQr ? 'false' : 'true');
    if (modalTabQr) modalTabQr.setAttribute('aria-selected', isQr ? 'true' : 'false');
    if (modalPanelMessage) modalPanelMessage.classList.toggle('hidden', isQr);
    if (modalPanelQr) modalPanelQr.classList.toggle('hidden', !isQr);
    if (isQr) {
      loadContactQr(activeQrFormat);
    }
  }

  if (modalTabMessage) {
    modalTabMessage.addEventListener('click', () => setModalTab('message'));
  }

  if (modalTabQr) {
    modalTabQr.addEventListener('click', () => setModalTab('qr'));
  }

  qrFormatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      loadContactQr(btn.dataset.qrFormat || 'vcard');
    });
  });

  if (copyDetailsBtn) {
    copyDetailsBtn.addEventListener('click', () => {
      copyText(FULL_CONTACT_DETAILS, copyDetailsBtn, 'Copy Details', 'Copied!');
    });
  }

  if (qrCopyDetailsBtn) {
    qrCopyDetailsBtn.addEventListener('click', () => {
      copyText(FULL_CONTACT_DETAILS, qrCopyDetailsBtn, 'Copy Details', 'Copied!');
    });
  }

  if (contactSubjectInput) contactSubjectInput.addEventListener('input', updateMailtoHref);
  if (contactMessageInput) contactMessageInput.addEventListener('input', updateMailtoHref);

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = (contactNameInput?.value || '').trim();
      const email = (contactEmailInput?.value || '').trim();
      const subject = (contactSubjectInput?.value || '').trim();
      const message = (contactMessageInput?.value || '').trim();

      if (!name || !email || !message) {
        setContactStatus('error', 'Please fill in your name, email, and message.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setContactStatus('error', 'Please enter a valid email address.');
        return;
      }

      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = true;
        contactSubmitBtn.textContent = 'Sending...';
      }

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, subject, message }),
        });
        const result = await res.json().catch(() => ({}));
        if (!res.ok) {
          setContactStatus('error', result.error || 'Unable to send message right now.');
          return;
        }
        const refNote = result.id ? ` (Ref: ${result.id})` : '';
        const deliveryNote = result.emailed
          ? `Message sent and saved! Thanks for reaching out, ${name}.${refNote}`
          : `Message saved to inbox! Thanks for reaching out, ${name}.${refNote}`;
        setContactStatus('success', deliveryNote);
        contactForm.reset();
        updateMailtoHref();
      } catch {
        setContactStatus('error', 'Network error while sending message. Try copying the email instead.');
      } finally {
        if (contactSubmitBtn) {
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.textContent = 'Send Message';
        }
      }
    });
  }

  const timelineFilterBtns = document.querySelectorAll('.timeline-filter-btn');
  const timelineItems = document.querySelectorAll('#timeline-list .timeline-item');
  timelineFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.timelineFilter || 'all';
      timelineFilterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      timelineItems.forEach((item) => {
        const match = filter === 'all' || item.dataset.kind === filter;
        item.classList.toggle('hidden', !match);
      });
    });
  });

  const testimonialsViewport = document.getElementById('testimonials-viewport');
  const testimonialsTrack = document.getElementById('testimonials-track');
  const testimonialPrev = document.getElementById('testimonial-prev');
  const testimonialNext = document.getElementById('testimonial-next');
  const testimonialViewToggle = document.getElementById('testimonial-view-toggle');
  const testimonialDots = document.querySelectorAll('#testimonials-dots .testimonials-dot');
  const testimonialDotsWrap = document.getElementById('testimonials-dots');
  const totalSlides = testimonialDots.length;
  let currentSlide = 0;
  let isGridView = false;

  function updateCarousel() {
    if (testimonialsTrack && !isGridView) {
      testimonialsTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    }
    testimonialDots.forEach((dot, idx) => {
      dot.setAttribute('aria-selected', idx === currentSlide ? 'true' : 'false');
    });
  }

  if (testimonialPrev) {
    testimonialPrev.addEventListener('click', () => {
      currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
      updateCarousel();
    });
  }

  if (testimonialNext) {
    testimonialNext.addEventListener('click', () => {
      currentSlide = (currentSlide + 1) % totalSlides;
      updateCarousel();
    });
  }

  testimonialDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.slide || 0);
      if (!Number.isNaN(idx)) {
        currentSlide = idx;
        updateCarousel();
      }
    });
  });

  if (testimonialViewToggle && testimonialsViewport) {
    testimonialViewToggle.addEventListener('click', () => {
      isGridView = !isGridView;
      testimonialsViewport.classList.toggle('is-grid', isGridView);
      testimonialViewToggle.setAttribute('aria-pressed', isGridView ? 'true' : 'false');
      testimonialViewToggle.textContent = isGridView ? 'Carousel' : 'View All';
      if (testimonialPrev) testimonialPrev.classList.toggle('hidden', isGridView);
      if (testimonialNext) testimonialNext.classList.toggle('hidden', isGridView);
      if (testimonialDotsWrap) testimonialDotsWrap.classList.toggle('hidden', isGridView);
      if (!isGridView) updateCarousel();
    });
  }

  const certFilterBtns = document.querySelectorAll('.cert-filter-btn');
  const certCards = document.querySelectorAll('#certs-grid .cert-badge-card');
  certFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.certFilter || 'all';
      certFilterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      certCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.certCategory === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // Sticky section nav scroll spy & heading copy-anchor links
  const sectionNavLinks = Array.from(document.querySelectorAll('#section-nav .section-nav-link'));
  const sectionHeadings = sectionNavLinks
    .map((link) => document.getElementById(link.dataset.navTarget || ''))
    .filter(Boolean);

  function setActiveNavLink(id) {
    sectionNavLinks.forEach((link) => {
      const isMatch = link.dataset.navTarget === id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (sectionHeadings.length) {
    sectionHeadings.forEach((heading) => {
      const anchorBtn = document.createElement('button');
      anchorBtn.type = 'button';
      anchorBtn.className = 'heading-anchor';
      anchorBtn.textContent = '#';
      anchorBtn.title = `Copy link to ${heading.textContent.trim()}`;
      anchorBtn.setAttribute('aria-label', `Copy link to ${heading.textContent.trim()} section`);
      anchorBtn.addEventListener('click', () => {
        const url = `${window.location.origin}${window.location.pathname}#${heading.id}`;
        history.replaceState(null, '', `#${heading.id}`);
        copyText(url, anchorBtn, '#', '✓');
        anchorBtn.classList.add('is-copied');
        setTimeout(() => anchorBtn.classList.remove('is-copied'), 1500);
      });
      heading.appendChild(anchorBtn);
    });

    const updateActiveSection = () => {
      if (previewPanel && previewPanel.classList.contains('hidden')) return;
      const offset = 110;
      let activeId = sectionHeadings[0].id;
      for (const h of sectionHeadings) {
        if (h.getBoundingClientRect().top <= offset) {
          activeId = h.id;
        }
      }
      setActiveNavLink(activeId);
    };

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
  }

  // Back to top button
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      backToTopBtn.classList.toggle('is-visible', window.scrollY > 320);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Printable PDF resume export (temporarily reveals filtered cards for a complete PDF)
  const printResumeBtn = document.getElementById('print-resume-btn');
  let printHiddenSnapshot = [];
  let printWasRaw = false;

  function prepareForPrint() {
    printWasRaw = Boolean(rawPanelWrap && !rawPanelWrap.classList.contains('hidden'));
    if (printWasRaw) showPreview();
    printHiddenSnapshot = Array.from(
      document.querySelectorAll(
        '#projects-grid .project-card.hidden, #timeline-list .timeline-item.hidden, #certs-grid .cert-badge-card.hidden'
      )
    );
    printHiddenSnapshot.forEach((el) => el.classList.remove('hidden'));
    document.querySelectorAll('.scroll-reveal-item, .skill-card').forEach((el) => {
      el.classList.add('is-visible');
    });
  }

  function restoreAfterPrint() {
    printHiddenSnapshot.forEach((el) => el.classList.add('hidden'));
    printHiddenSnapshot = [];
    if (printWasRaw) {
      showRaw();
      printWasRaw = false;
    }
  }

  window.addEventListener('beforeprint', prepareForPrint);
  window.addEventListener('afterprint', restoreAfterPrint);

  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      prepareForPrint();
      window.print();
    });
  }

  // Live Featured Projects sync & Case-Study Drawer
  const TECH_DOT_COLORS = {
    TypeScript: '#3178c6',
    JavaScript: '#f1e05a',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Swift: '#f05138',
    SwiftUI: '#007aff',
    iOS: '#1f2328',
    Flutter: '#02569b',
    Dart: '#00b4ab',
    Android: '#3ddc84',
    React: '#087ea4',
    'AI / LLM': '#8b5cf6',
  };

  const projectsDataMap = new Map([
    [
      'ISIPlay-iOS',
      {
        id: 'ISIPlay-iOS',
        title: 'ISIPlay-iOS',
        category: 'mobile',
        role: 'Creator & Frontend / Mobile UI Developer',
        summary: 'Interactive iOS interface and app emulator built for the browser with responsive touch-style navigation.',
        problem: 'Demonstrating mobile app flows and iOS interaction patterns directly in a browser without requiring Xcode or TestFlight installation.',
        solution: 'Built a lightweight web-based iOS shell featuring familiar home-screen ergonomics, interactive app launching, and touch-friendly transitions.',
        highlights: [
          'Zero-install browser preview deployed via GitHub Pages for instant recruiter demos.',
          'Mimics native iOS layout proportions, iconography rhythm, and gesture-inspired transitions.',
          'Pure JavaScript, HTML, and CSS implementation keeping load times minimal on mobile and desktop.',
        ],
        tech: ['JavaScript', 'HTML', 'CSS'],
        image: '/images/isiplay-ios.jpg',
        liveUrl: 'https://ismayilofficial.github.io/ISIPlay-iOS/',
        repoUrl: 'https://github.com/IsmayilOfficial/ISIPlay-iOS',
      },
    ],
    [
      'SwiftUI-Weather',
      {
        id: 'SwiftUI-Weather',
        title: 'SwiftUI-Weather',
        category: 'mobile',
        role: 'iOS Developer',
        summary: 'Native iOS weather forecast application crafted with declarative SwiftUI views, day/night themes, and multi-day cards.',
        problem: 'Translating live-feeling forecast data into clean, glanceable native iOS screens with smooth visual state changes.',
        solution: 'Composed modular SwiftUI view hierarchies with reusable forecast tiles, adaptive SF Symbols, and instant day/night mode switching.',
        highlights: [
          'Declarative SwiftUI architecture separating weather cards, gradients, and state toggles.',
          'Responsive day/night visual palette adapting sky gradients and iconography together.',
          'Built as part of Ismayil’s active native iOS learning and prototyping track.',
        ],
        tech: ['Swift', 'SwiftUI', 'iOS'],
        image: '/images/swiftui-weather.jpg',
        liveUrl: '',
        repoUrl: 'https://github.com/IsmayilOfficial/SwiftUI-Weather',
      },
    ],
    [
      'simpleFlutterExamApp',
      {
        id: 'simpleFlutterExamApp',
        title: 'simpleFlutterExamApp',
        category: 'mobile',
        role: 'Flutter Developer',
        summary: 'Cross-platform mobile quiz and exam practice application built with Flutter widgets and state-driven scoring.',
        problem: 'Giving learners a focused mobile interface to step through exam questions, verify choices, and track progress without distractions.',
        solution: 'Implemented a Dart/Flutter application with clean widget separation, reactive score tracking, and instant answer feedback flows.',
        highlights: [
          'Single Dart codebase structured for cross-platform Android and mobile deployment.',
          'Predictable state transitions across question navigation, answer selection, and result summary.',
          'Material widget styling tuned for readability on compact phone viewports.',
        ],
        tech: ['Flutter', 'Dart', 'Android'],
        image: '/images/flutter-exam.jpg',
        liveUrl: '',
        repoUrl: 'https://github.com/IsmayilOfficial/simpleFlutterExamApp',
      },
    ],
    [
      'Nigar-headhunter',
      {
        id: 'Nigar-headhunter',
        title: 'Nigar-headhunter',
        category: 'web',
        role: 'Full-Stack Web Developer',
        summary: 'AI career assistant web app featuring ATS-friendly CV generation, vacancy matching, and interview preparation.',
        problem: 'Job seekers spend hours rewriting CVs for each role and preparing unstructured answers for screening interviews.',
        solution: 'Created a TypeScript and React web application combining structured resume workflows with AI-assisted vacancy matching and interview prep.',
        highlights: [
          'Typed React frontend guiding users smoothly from profile input to tailored CV output.',
          'Role-matching workflow aligned with ATS readability and recruiter scan patterns.',
          'Combines practical UI/UX craftsmanship with modern LLM-assisted product flows.',
        ],
        tech: ['TypeScript', 'React', 'AI / LLM'],
        image: '/images/nigar-headhunter.jpg',
        liveUrl: '',
        repoUrl: 'https://github.com/IsmayilOfficial/Nigar-headhunter',
      },
    ],
    [
      'KinoVault',
      {
        id: 'KinoVault',
        title: 'KinoVault',
        category: 'web',
        role: 'Frontend / Full-Stack Developer',
        summary: 'Online cinema web application for browsing film catalogs, filtering genres, and exploring movie details.',
        problem: 'Browsing large media catalogs quickly requires intuitive filtering, strong visual hierarchy, and crisp detail views.',
        solution: 'Engineered a responsive web catalog supporting genre discovery, poster-first card grids, and rich detail views for individual titles.',
        highlights: [
          'Responsive grid layout maintaining crisp card rhythm across mobile and widescreen viewports.',
          'TypeScript and CSS architecture built for maintainable catalog filtering and detail navigation.',
          'Focused on media browsing ergonomics and fast visual scanning.',
        ],
        tech: ['TypeScript', 'JavaScript', 'CSS'],
        image: '/images/kinovault.jpg',
        liveUrl: '',
        repoUrl: 'https://github.com/IsmayilOfficial/KinoVault',
      },
    ],
    [
      'FMdataA',
      {
        id: 'FMdataA',
        title: 'FMdataA',
        category: 'web',
        role: 'Full-Stack Web Developer',
        summary: 'Lightweight BI & data analytics web app supporting CSV/Excel import, cross-filtered charts, and automated insights.',
        problem: 'Inspecting spreadsheets and spotting trends often forces teams into heavy BI tooling for quick exploratory analysis.',
        solution: 'Built a browser-friendly analytics tool for ingesting tabular files, cross-filtering visual metrics, and surfacing clear summary insights.',
        highlights: [
          'Designed around rapid upload-to-insight workflows for everyday CSV and Excel datasets.',
          'Interactive cross-filtering keeps charts and summaries synchronized cleanly.',
          'Pairs TypeScript data handling with clean, distraction-free dashboard presentation.',
        ],
        tech: ['TypeScript', 'HTML', 'CSS'],
        image: '/images/fmdata.jpg',
        liveUrl: '',
        repoUrl: 'https://github.com/IsmayilOfficial/FMdataA',
      },
    ],
  ]);

  function createMetaIcon(pathD) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', pathD);
    svg.appendChild(p);
    return svg;
  }

  function renderProjectMetaRow(project) {
    const metaEl = document.querySelector(`[data-project-meta="${project.id}"]`);
    if (!metaEl) return;
    metaEl.textContent = '';

    const starSpan = document.createElement('span');
    starSpan.className = 'project-meta-item';
    starSpan.append(
      createMetaIcon('M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z'),
      document.createTextNode(String(project.stars ?? 0))
    );

    const forkSpan = document.createElement('span');
    forkSpan.className = 'project-meta-item';
    forkSpan.append(
      createMetaIcon('M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z'),
      document.createTextNode(String(project.forks ?? 0))
    );

    metaEl.append(starSpan, forkSpan);

    if (project.updatedAt) {
      const updSpan = document.createElement('span');
      updSpan.className = 'project-meta-item';
      updSpan.textContent = `Updated ${formatRelativeTime(project.updatedAt)}`;
      metaEl.appendChild(updSpan);
    }
  }

  async function loadFeaturedProjects() {
    try {
      const res = await fetch('/api/featured-projects');
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data.projects)) return;
      data.projects.forEach((p) => {
        if (p && p.id) {
          projectsDataMap.set(p.id, p);
          renderProjectMetaRow(p);
        }
      });
      window.dispatchEvent(
        new CustomEvent('projects-chart:update', {
          detail: {
            projects: data.projects,
          },
        })
      );
    } catch {
      // Keep curated case study data available offline
    }
  }

  loadFeaturedProjects();

  const caseDrawer = document.getElementById('case-study-drawer');
  const caseDrawerClose = document.getElementById('case-study-close');
  const drawerTitle = document.getElementById('drawer-project-title');
  const drawerKind = document.getElementById('drawer-project-kind');
  const drawerRole = document.getElementById('drawer-project-role');
  const drawerStars = document.getElementById('drawer-stat-stars');
  const drawerForks = document.getElementById('drawer-stat-forks');
  const drawerUpdated = document.getElementById('drawer-stat-updated');
  const drawerSummary = document.getElementById('drawer-summary');
  const drawerProblem = document.getElementById('drawer-problem');
  const drawerSolution = document.getElementById('drawer-solution');
  const drawerHighlights = document.getElementById('drawer-highlights');
  const drawerTechList = document.getElementById('drawer-tech-list');
  const drawerCommitSection = document.getElementById('drawer-commit-section');
  const drawerCommitMsg = document.getElementById('drawer-commit-msg');
  const drawerCommitSha = document.getElementById('drawer-commit-sha');
  const drawerCommitDate = document.getElementById('drawer-commit-date');
  const drawerLiveLink = document.getElementById('drawer-live-link');
  const drawerRepoLink = document.getElementById('drawer-repo-link');
  const drawerShareBtn = document.getElementById('drawer-share-btn');
  const drawerCopyUrlBtn = document.getElementById('drawer-copy-url-btn');

  const caseTabOverview = document.getElementById('case-tab-overview');
  const caseTabArch = document.getElementById('case-tab-arch');
  const caseTabReadme = document.getElementById('case-tab-readme');
  const caseTabPreview = document.getElementById('case-tab-preview');
  const casePanelOverview = document.getElementById('case-panel-overview');
  const casePanelArch = document.getElementById('case-panel-arch');
  const casePanelReadme = document.getElementById('case-panel-readme');
  const casePanelPreview = document.getElementById('case-panel-preview');

  const archFlowStepsEl = document.getElementById('arch-flow-steps');
  const archLayersGridEl = document.getElementById('arch-layers-grid');
  const archDecisionsListEl = document.getElementById('arch-decisions-list');

  const caseReadmeModeRendered = document.getElementById('case-readme-mode-rendered');
  const caseReadmeModeRaw = document.getElementById('case-readme-mode-raw');
  const caseReadmeCopy = document.getElementById('case-readme-copy');
  const caseReadmeStatus = document.getElementById('case-readme-status');
  const caseReadmeRendered = document.getElementById('case-readme-rendered');
  const caseReadmeRaw = document.getElementById('case-readme-raw');

  const casePreviewUrlLabel = document.getElementById('case-preview-url-label');
  const casePreviewLoadBtn = document.getElementById('case-preview-load-btn');
  const casePreviewExtLink = document.getElementById('case-preview-ext-link');
  const casePreviewFrameWrap = document.getElementById('case-preview-frame-wrap');
  const casePreviewPlaceholder = document.getElementById('case-preview-placeholder');

  let lastDrawerTrigger = null;
  let currentDrawerRepoUrl = '';
  let activeCaseTab = 'overview';
  let activeCaseReadmeMode = 'rendered';
  let activeCaseReadmeMarkdown = '';
  const caseReadmeCache = new Map();

  const DEFAULT_PROJECT_ARCHITECTURES = {
    'ISIPlay-iOS': {
      flow: ['Touch / Click Input', 'Springboard App Router', 'Interactive App Frame', 'Animated Dock & State'],
      layers: [
        {
          title: 'Shell & Home Grid',
          desc: 'Emulates iOS home screen layout proportions, status bar clock, and icon grid responsiveness.',
        },
        {
          title: 'App Lifecycle State',
          desc: 'Handles launching, switching, and closing simulated apps with hardware-like scale transitions.',
        },
        {
          title: 'CSS Motion Layer',
          desc: 'Zero-dependency transitions tuned to keep 60fps animations on mobile and desktop browsers.',
        },
        {
          title: 'GitHub Pages Delivery',
          desc: 'Single static asset bundle allowing instant recruiter testing without Xcode or simulators.',
        },
      ],
      decisions: [
        'Kept dependencies at zero using vanilla JS/CSS so cold-load stays under a single network round-trip.',
        'Isolated each mini-app view inside clean DOM containers for predictable focus and back navigation.',
      ],
    },
    'SwiftUI-Weather': {
      flow: ['Forecast Data Model', 'Theme State (Day / Night)', 'Composable Weather Views', 'SF Symbols & Gradients'],
      layers: [
        {
          title: 'Forecast State Store',
          desc: 'Tracks temperature metrics, multi-day hourly blocks, and user-toggled day/night appearance.',
        },
        {
          title: 'Declarative View Tree',
          desc: 'Splits hero conditions, daily rows, and location header into small reusable SwiftUI structs.',
        },
        {
          title: 'Adaptive SF Symbols',
          desc: 'Uses multicolor Apple SF Symbols and dynamic sky LinearGradients synchronized to weather state.',
        },
        {
          title: 'Xcode Preview Harness',
          desc: 'Structured preview providers verify compact and large iPhone screen ergonomics side by side.',
        },
      ],
      decisions: [
        'Preferred immutable value types for weather rows so SwiftUI diffing stays fast and bug-free.',
        'Grouped theme gradient stops cleanly into a single binding for instant night-mode transitions.',
      ],
    },
    simpleFlutterExamApp: {
      flow: ['Question Bank Model', 'Quiz State Controller', 'Material Question Card', 'Instant Score Summary'],
      layers: [
        {
          title: 'Typed Question Schema',
          desc: 'Immutable Dart models representing prompt text, candidate options, and correct answer index.',
        },
        {
          title: 'Stateful Progress Flow',
          desc: 'Manages question index, answer locking, and cumulative scoring with clean reset lifecycle.',
        },
        {
          title: 'Material UI Widgets',
          desc: 'Responsive button spacing and clear visual states tuned for one-handed smartphone usage.',
        },
        {
          title: 'Cross-Platform Build',
          desc: 'Single Flutter codebase compilable to Android APKs and mobile targets from one project tree.',
        },
      ],
      decisions: [
        'Decoupled quiz state transitions from presentation widgets to make scoring rules straightforward to extend.',
        'Prioritized high-contrast answer states and spacious tap targets for fast study sessions.',
      ],
    },
    'Nigar-headhunter': {
      flow: ['Profile & CV Input', 'AI Prompt & Parser', 'ATS Resume Builder', 'Interview Q&A Coach'],
      layers: [
        {
          title: 'Structured Intake Form',
          desc: 'Typed TypeScript schemas validate work history, skills, and target vacancy requirements.',
        },
        {
          title: 'LLM Orchestration Layer',
          desc: 'Generates role-tailored bullet points, match scores, and interview preparation prompts.',
        },
        {
          title: 'ATS Document Formatter',
          desc: 'Outputs clean single-column CV structures engineered for automated applicant tracking parsers.',
        },
        {
          title: 'React Client Shell',
          desc: 'Guided multi-step workflow keeping edits live-previewed before export or copy.',
        },
      ],
      decisions: [
        'Enforced strict TypeScript contracts on resume payloads so generated sections never drop fields.',
        'Balanced AI rewriting suggestions with explicit user review steps to preserve factual accuracy.',
      ],
    },
    KinoVault: {
      flow: ['Catalog API / Data', 'Genre & Query Filter', 'Responsive Poster Grid', 'Movie Detail Route'],
      layers: [
        {
          title: 'Media Catalog Engine',
          desc: 'Indexes genres, release metadata, and search queries with snappy client-side responsiveness.',
        },
        {
          title: 'Poster-First Card Grid',
          desc: 'Adaptive CSS grid preserves balanced card aspect ratios from mobile screens to 4K monitors.',
        },
        {
          title: 'Detail View Presenter',
          desc: 'Surfaces synopsis, cast/rating signals, and genre tags cleanly without visual clutter.',
        },
        {
          title: 'TypeScript UI Logic',
          desc: 'Modular filtering and routing helpers built for clarity and easy API swap-in.',
        },
      ],
      decisions: [
        'Kept card chrome minimal so movie artwork and genre signals drive rapid visual scanning.',
        'Built typed catalog adapters to isolate UI components from underlying metadata changes.',
      ],
    },
    FMdataA: {
      flow: ['CSV / Excel Upload', 'Client Tabular Parser', 'Cross-Filter Aggregator', 'Charts & Insights UI'],
      layers: [
        {
          title: 'File Ingestion Pipeline',
          desc: 'Parses spreadsheet rows client-side, detects column types (numeric, date, categorical), and normalizes nulls.',
        },
        {
          title: 'Cross-Filter State Engine',
          desc: 'Propagates chart selections across KPI cards, tables, and secondary charts in real time.',
        },
        {
          title: 'Automated Insight Rules',
          desc: 'Computes summary totals, outlier highlights, and distribution metrics automatically after upload.',
        },
        {
          title: 'Responsive BI Canvas',
          desc: 'Compact TypeScript dashboard grid engineered for zero-setup spreadsheet analysis in any browser.',
        },
      ],
      decisions: [
        'Processed datasets directly in the browser for instant zero-latency cross-filtering and user data privacy.',
        'Typed column metadata detection so numeric aggregations stay accurate across messy CSV exports.',
      ],
    },
  };

  function getCaseI18n(key, fallback) {
    const val = window.__portfolioI18n?.getLabel?.(key);
    return val !== undefined && val !== '' ? val : fallback;
  }

  function renderArchitecturePanel(project) {
    if (!project) return;
    const localizedArch =
      window.__portfolioI18n?.getProjectArchitecture?.(project.id) || null;
    const arch = localizedArch || DEFAULT_PROJECT_ARCHITECTURES[project.id];
    if (!arch) return;

    const archHeadings = getCaseI18n('archHeadings', [
      'System Data & Interaction Flow',
      'Core Modules & Responsibilities',
      'Key Engineering Decisions',
    ]);
    const flowH = document.getElementById('arch-flow-heading');
    const layersH = document.getElementById('arch-layers-heading');
    const decH = document.getElementById('arch-decisions-heading');
    if (flowH && archHeadings[0]) flowH.textContent = archHeadings[0];
    if (layersH && archHeadings[1]) layersH.textContent = archHeadings[1];
    if (decH && archHeadings[2]) decH.textContent = archHeadings[2];

    if (archFlowStepsEl) {
      archFlowStepsEl.textContent = '';
      (arch.flow || []).forEach((step, idx) => {
        const badge = document.createElement('span');
        badge.className = 'arch-step';
        badge.textContent = step;
        archFlowStepsEl.appendChild(badge);
        if (idx < arch.flow.length - 1) {
          const arrow = document.createElement('span');
          arrow.className = 'arch-step-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '→';
          archFlowStepsEl.appendChild(arrow);
        }
      });
    }

    if (archLayersGridEl) {
      archLayersGridEl.textContent = '';
      (arch.layers || []).forEach((layer) => {
        const card = document.createElement('div');
        card.className = 'arch-layer-card';
        const title = document.createElement('h4');
        title.className = 'arch-layer-title';
        title.textContent = layer.title;
        const desc = document.createElement('p');
        desc.className = 'arch-layer-desc';
        desc.textContent = layer.desc;
        card.append(title, desc);
        archLayersGridEl.appendChild(card);
      });
    }

    if (archDecisionsListEl) {
      archDecisionsListEl.textContent = '';
      (arch.decisions || []).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        archDecisionsListEl.appendChild(li);
      });
    }
  }

  function setCaseReadmeMode(mode) {
    activeCaseReadmeMode = mode === 'raw' ? 'raw' : 'rendered';
    if (caseReadmeModeRendered) {
      caseReadmeModeRendered.setAttribute(
        'aria-pressed',
        activeCaseReadmeMode === 'rendered' ? 'true' : 'false'
      );
    }
    if (caseReadmeModeRaw) {
      caseReadmeModeRaw.setAttribute(
        'aria-pressed',
        activeCaseReadmeMode === 'raw' ? 'true' : 'false'
      );
    }
    if (caseReadmeRendered) {
      caseReadmeRendered.classList.toggle('hidden', activeCaseReadmeMode === 'raw');
    }
    if (caseReadmeRaw) {
      caseReadmeRaw.classList.toggle('hidden', activeCaseReadmeMode !== 'raw');
    }
  }

  async function loadCaseStudyReadme(projectId) {
    if (!projectId) return;
    setCaseReadmeMode(activeCaseReadmeMode);

    const renderMarkdownIntoPanel = (mdText) => {
      activeCaseReadmeMarkdown = mdText || '';
      if (caseReadmeCopy) caseReadmeCopy.disabled = !activeCaseReadmeMarkdown;
      if (caseReadmeRaw) {
        caseReadmeRaw.textContent =
          activeCaseReadmeMarkdown ||
          getCaseI18n('repoNoReadme', 'No README.md found in this repository.');
      }
      if (caseReadmeRendered) {
        if (activeCaseReadmeMarkdown && typeof window.renderSafeMarkdown === 'function') {
          window.renderSafeMarkdown(caseReadmeRendered, activeCaseReadmeMarkdown, {
            repoBaseUrl: `https://github.com/IsmayilOfficial/${encodeURIComponent(projectId)}/blob/main/`,
            rawBaseUrl: `https://raw.githubusercontent.com/IsmayilOfficial/${encodeURIComponent(projectId)}/main/`,
          });
        } else {
          caseReadmeRendered.textContent = '';
          const empty = document.createElement('div');
          empty.className = 'md-empty';
          empty.textContent = getCaseI18n(
            'repoNoReadme',
            'No README.md found in this repository.'
          );
          caseReadmeRendered.appendChild(empty);
        }
      }
    };

    if (caseReadmeCache.has(projectId)) {
      if (caseReadmeStatus) caseReadmeStatus.classList.add('hidden');
      renderMarkdownIntoPanel(caseReadmeCache.get(projectId));
      return;
    }

    if (caseReadmeStatus) {
      caseReadmeStatus.textContent = getCaseI18n(
        'repoLoadingReadme',
        'Fetching README.md from GitHub...'
      );
      caseReadmeStatus.classList.remove('hidden');
    }
    if (caseReadmeRendered) caseReadmeRendered.textContent = '';
    if (caseReadmeRaw) caseReadmeRaw.textContent = '';

    try {
      const res = await fetch(`/api/github-repo/${encodeURIComponent(projectId)}/readme`);
      if (!res.ok) throw new Error('Failed to load README');
      const data = await res.json();
      const md = typeof data.readme === 'string' ? data.readme : '';
      caseReadmeCache.set(projectId, md);
      if (currentOpenProjectId === projectId) {
        if (caseReadmeStatus) caseReadmeStatus.classList.add('hidden');
        renderMarkdownIntoPanel(md);
      }
    } catch {
      if (caseReadmeStatus && currentOpenProjectId === projectId) {
        caseReadmeStatus.textContent = getCaseI18n(
          'repoReadmeError',
          'Could not fetch README.md right now. Open on GitHub to view files.'
        );
        caseReadmeStatus.classList.remove('hidden');
      }
    }
  }

  function resetCasePreviewFrame(project) {
    if (!casePreviewFrameWrap) return;
    const existingIframe = casePreviewFrameWrap.querySelector('iframe');
    if (existingIframe) existingIframe.remove();
    if (casePreviewPlaceholder) {
      casePreviewPlaceholder.classList.remove('hidden');
      casePreviewPlaceholder.textContent = getCaseI18n(
        'casePreviewPlaceholder',
        'Click "Load Interactive Preview" to launch the live browser demo inline.'
      );
    }
    if (casePreviewUrlLabel) {
      casePreviewUrlLabel.textContent = project?.liveUrl || '';
    }
    if (casePreviewExtLink) {
      casePreviewExtLink.href = project?.liveUrl || '#';
    }
  }

  function mountCasePreviewFrame() {
    const project = projectsDataMap.get(currentOpenProjectId);
    if (!project || !project.liveUrl || !casePreviewFrameWrap) return;
    if (casePreviewFrameWrap.querySelector('iframe')) return;

    try {
      const parsed = new URL(project.liveUrl);
      if (parsed.protocol !== 'https:') return;
      if (casePreviewPlaceholder) casePreviewPlaceholder.classList.add('hidden');
      const iframe = document.createElement('iframe');
      iframe.className = 'case-preview-frame';
      iframe.src = parsed.href;
      iframe.title = `${project.title} live preview`;
      iframe.loading = 'lazy';
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      casePreviewFrameWrap.appendChild(iframe);
    } catch {
      // Ignore malformed preview URL
    }
  }

  function setCaseStudyTab(tabName) {
    const normalized = ['overview', 'arch', 'readme', 'preview'].includes(tabName)
      ? tabName
      : 'overview';
    activeCaseTab = normalized;

    if (caseTabOverview) {
      caseTabOverview.setAttribute('aria-selected', normalized === 'overview' ? 'true' : 'false');
    }
    if (caseTabArch) {
      caseTabArch.setAttribute('aria-selected', normalized === 'arch' ? 'true' : 'false');
    }
    if (caseTabReadme) {
      caseTabReadme.setAttribute('aria-selected', normalized === 'readme' ? 'true' : 'false');
    }
    if (caseTabPreview) {
      caseTabPreview.setAttribute('aria-selected', normalized === 'preview' ? 'true' : 'false');
    }

    if (casePanelOverview) casePanelOverview.classList.toggle('hidden', normalized !== 'overview');
    if (casePanelArch) casePanelArch.classList.toggle('hidden', normalized !== 'arch');
    if (casePanelReadme) casePanelReadme.classList.toggle('hidden', normalized !== 'readme');
    if (casePanelPreview) casePanelPreview.classList.toggle('hidden', normalized !== 'preview');

    if (normalized === 'readme' && currentOpenProjectId) {
      loadCaseStudyReadme(currentOpenProjectId);
    }
  }

  if (caseTabOverview) caseTabOverview.addEventListener('click', () => setCaseStudyTab('overview'));
  if (caseTabArch) caseTabArch.addEventListener('click', () => setCaseStudyTab('arch'));
  if (caseTabReadme) caseTabReadme.addEventListener('click', () => setCaseStudyTab('readme'));
  if (caseTabPreview) caseTabPreview.addEventListener('click', () => setCaseStudyTab('preview'));
  if (caseReadmeModeRendered) {
    caseReadmeModeRendered.addEventListener('click', () => setCaseReadmeMode('rendered'));
  }
  if (caseReadmeModeRaw) {
    caseReadmeModeRaw.addEventListener('click', () => setCaseReadmeMode('raw'));
  }
  if (caseReadmeCopy) {
    caseReadmeCopy.addEventListener('click', () => {
      if (!activeCaseReadmeMarkdown) return;
      copyText(
        activeCaseReadmeMarkdown,
        caseReadmeCopy,
        caseReadmeCopy.dataset.defaultLabel || caseReadmeCopy.textContent || 'Copy Markdown',
        caseReadmeCopy.dataset.copiedLabel || 'Copied!'
      );
    });
  }
  if (casePreviewLoadBtn) {
    casePreviewLoadBtn.addEventListener('click', mountCasePreviewFrame);
  }

  function renderDrawerContent(project) {
    const localized =
      window.__portfolioI18n && typeof window.__portfolioI18n.getLocalizedProject === 'function'
        ? window.__portfolioI18n.getLocalizedProject(project)
        : project;

    if (drawerTitle) drawerTitle.textContent = project.title;
    if (drawerKind) {
      const mobileLbl =
        window.__portfolioI18n?.getLabel?.('filterMobile') || 'Mobile';
      const webLbl =
        window.__portfolioI18n?.getLabel?.('filterWeb') || 'Web';
      drawerKind.textContent = project.category === 'mobile' ? mobileLbl : webLbl;
      drawerKind.className = `project-kind ${project.category === 'mobile' ? 'project-kind--mobile' : 'project-kind--web'}`;
    }
    if (drawerRole) drawerRole.textContent = localized.role || project.role || '';
    const drawerHeroWrap = document.getElementById('drawer-hero-wrap');
    const drawerHeroImg = document.getElementById('drawer-hero-img');
    if (drawerHeroWrap && drawerHeroImg) {
      if (project.image) {
        drawerHeroImg.src = project.image;
        drawerHeroImg.alt = `${project.title} showcase visual`;
        drawerHeroWrap.classList.remove('hidden');
      } else {
        drawerHeroWrap.classList.add('hidden');
      }
    }
    if (drawerStars) drawerStars.textContent = String(project.stars ?? '—');
    if (drawerForks) drawerForks.textContent = String(project.forks ?? '—');
    if (drawerUpdated) {
      drawerUpdated.textContent = project.updatedAt ? formatRelativeTime(project.updatedAt) : '—';
    }
    if (drawerSummary) drawerSummary.textContent = localized.summary || project.summary || '';
    if (drawerProblem) drawerProblem.textContent = localized.problem || project.problem || '';
    if (drawerSolution) drawerSolution.textContent = localized.solution || project.solution || '';

    if (drawerHighlights) {
      drawerHighlights.textContent = '';
      const hlList = Array.isArray(localized.highlights)
        ? localized.highlights
        : project.highlights || [];
      hlList.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        drawerHighlights.appendChild(li);
      });
    }

    if (drawerTechList) {
      drawerTechList.textContent = '';
      (project.tech || []).forEach((techName) => {
        const badge = document.createElement('span');
        badge.className = 'tech-badge';
        const dot = document.createElement('span');
        dot.className = 'tech-dot';
        dot.style.backgroundColor = TECH_DOT_COLORS[techName] || '#8b949e';
        badge.append(dot, document.createTextNode(techName));
        drawerTechList.appendChild(badge);
      });
    }

    if (drawerCommitSection) {
      if (project.latestCommit && project.latestCommit.message) {
        drawerCommitSection.classList.remove('hidden');
        if (drawerCommitMsg) drawerCommitMsg.textContent = project.latestCommit.message;
        if (drawerCommitSha) {
          drawerCommitSha.textContent = project.latestCommit.sha || 'commit';
          drawerCommitSha.href = project.latestCommit.url || project.repoUrl;
        }
        if (drawerCommitDate) {
          drawerCommitDate.textContent = project.latestCommit.date
            ? formatRelativeTime(project.latestCommit.date)
            : '';
        }
      } else {
        drawerCommitSection.classList.add('hidden');
      }
    }

    if (caseTabPreview) {
      caseTabPreview.classList.toggle('hidden', !project.liveUrl);
    }

    renderArchitecturePanel(project);
    resetCasePreviewFrame(project);

    if (drawerLiveLink) {
      if (project.liveUrl) {
        drawerLiveLink.href = project.liveUrl;
        drawerLiveLink.classList.remove('hidden');
      } else {
        drawerLiveLink.classList.add('hidden');
      }
    }

    if (drawerRepoLink) {
      drawerRepoLink.href = project.repoUrl || 'https://github.com/IsmayilOfficial';
    }
  }

  function openCaseStudy(projectId, triggerEl, skipUrlSync = false) {
    const project = projectsDataMap.get(projectId);
    if (!project || !caseDrawer) return;
    lastDrawerTrigger = triggerEl || null;
    currentDrawerRepoUrl = project.repoUrl || '';
    currentOpenProjectId = project.id;

    renderDrawerContent(project);
    setCaseStudyTab('overview');
    if (!skipUrlSync) {
      syncShareUrl();
    }

    caseDrawer.classList.remove('hidden');
    requestAnimationFrame(() => {
      caseDrawer.classList.add('is-open');
    });
    if (caseDrawerClose) {
      setTimeout(() => caseDrawerClose.focus(), 40);
    }
  }

  function closeCaseStudy() {
    if (!caseDrawer || caseDrawer.classList.contains('hidden')) return;
    currentOpenProjectId = '';
    syncShareUrl();
    resetCasePreviewFrame(null);
    caseDrawer.classList.remove('is-open');
    setTimeout(() => {
      caseDrawer.classList.add('hidden');
    }, 200);
    if (lastDrawerTrigger) lastDrawerTrigger.focus();
  }

  window.addEventListener('portfolio:lang-change', () => {
    if (currentOpenProjectId && caseDrawer && !caseDrawer.classList.contains('hidden')) {
      const p = projectsDataMap.get(currentOpenProjectId);
      if (p) renderDrawerContent(p);
    }
  });

  document.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCaseStudy(btn.dataset.openCase, btn);
    });
  });

  if (caseDrawerClose) caseDrawerClose.addEventListener('click', closeCaseStudy);
  if (caseDrawer) {
    caseDrawer.addEventListener('click', (e) => {
      if (e.target === caseDrawer) closeCaseStudy();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && caseDrawer && !caseDrawer.classList.contains('hidden')) {
      closeCaseStudy();
    }
  });

  // Keyboard ArrowLeft/ArrowRight navigation across all ARIA tablists
  document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
    tablist.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]:not(.hidden)'));
      if (!tabs.length) return;
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      e.preventDefault();
      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      const nextTab = tabs[nextIdx];
      if (nextTab) {
        nextTab.focus();
        nextTab.click();
      }
    });
  });

  if (drawerShareBtn) {
    drawerShareBtn.addEventListener('click', () => {
      syncShareUrl();
      const shareUrl = window.location.href;
      const defaultLbl = drawerShareBtn.dataset.defaultLabel || drawerShareBtn.textContent || 'Copy Link';
      const copiedLbl = drawerShareBtn.dataset.copiedLabel || 'Copied!';
      copyText(shareUrl, drawerShareBtn, defaultLbl, copiedLbl);
    });
  }
  if (drawerCopyUrlBtn) {
    drawerCopyUrlBtn.addEventListener('click', () => {
      if (currentDrawerRepoUrl) {
        const defaultLbl = drawerCopyUrlBtn.dataset.defaultLabel || drawerCopyUrlBtn.textContent || 'Copy Repo URL';
        const copiedLbl = drawerCopyUrlBtn.dataset.copiedLabel || 'Copied!';
        copyText(currentDrawerRepoUrl, drawerCopyUrlBtn, defaultLbl, copiedLbl);
      }
    });
  }

  // Hydrate filters and case study drawer from shareable URL params (?category=, ?q=, ?project=)
  (function hydrateFromUrlParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCat = (params.get('category') || '').toLowerCase();
      const urlQuery = params.get('q') || '';
      const urlProject = params.get('project') || '';

      let hasFilterUpdate = false;
      if (urlCat === 'mobile' || urlCat === 'web') {
        activeCategory = urlCat;
        filterButtons.forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.filter === urlCat ? 'true' : 'false');
        });
        hasFilterUpdate = true;
      }
      if (urlQuery && projectSearchInput) {
        projectSearchInput.value = urlQuery;
        hasFilterUpdate = true;
      }
      if (hasFilterUpdate) {
        applyProjectFilters(true);
      }

      if (urlProject && projectsDataMap.has(urlProject)) {
        openCaseStudy(urlProject, null, true);
      }
    } catch {
      // Ignore malformed query string
    }
  })();

  // Interactive Skills -> filter Featured Projects directly
  document.querySelectorAll('.skill-link-btn[data-skill-query], .skill-link-btn[data-skill-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetCat = btn.dataset.skillCategory || 'all';
      const targetQuery = btn.dataset.skillQuery || '';
      const catBtn = document.querySelector(`.project-filter-btn[data-filter="${targetCat}"]`);
      if (catBtn) catBtn.click();
      const searchEl = document.getElementById('project-search');
      if (searchEl) {
        searchEl.value = targetQuery;
        searchEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const projectsHeading = document.getElementById('projects-heading');
      if (projectsHeading) {
        projectsHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Badge hovercard quick actions & Escape dismissal (GitHub, LinkedIn, Gmail, Instagram)
  const gmailTipCompose = document.getElementById('gmail-tip-compose');
  const gmailTipQr = document.getElementById('gmail-tip-qr');
  const gmailTipCopy = document.getElementById('gmail-tip-copy');

  function dismissAllBadgeTooltips() {
    document.querySelectorAll('.github-badge-wrap, .badge-hover-wrap').forEach((wrap) => {
      wrap.classList.add('is-dismissed');
    });
  }

  if (gmailTipCompose) {
    gmailTipCompose.addEventListener('click', () => {
      dismissAllBadgeTooltips();
      openContactModal();
      setModalTab('message');
    });
  }
  if (gmailTipQr) {
    gmailTipQr.addEventListener('click', () => {
      dismissAllBadgeTooltips();
      openContactModal();
      setModalTab('qr');
    });
  }
  if (gmailTipCopy) {
    gmailTipCopy.addEventListener('click', () => {
      copyText(
        EMAIL_ADDRESS,
        gmailTipCopy,
        gmailTipCopy.dataset.defaultLabel || gmailTipCopy.textContent || 'Copy Email',
        gmailTipCopy.dataset.copiedLabel || 'Copied!'
      );
    });
  }

  document.querySelectorAll('.github-badge-wrap, .badge-hover-wrap').forEach((wrap) => {
    wrap.addEventListener('mouseleave', () => {
      wrap.classList.remove('is-dismissed');
    });
    wrap.addEventListener('focusout', (e) => {
      if (!wrap.contains(e.relatedTarget)) {
        wrap.classList.remove('is-dismissed');
      }
    });
    wrap.querySelectorAll('.gh-tip-link[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        wrap.classList.add('is-dismissed');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && (wrap.matches(':hover') || wrap.contains(document.activeElement))) {
        wrap.classList.add('is-dismissed');
      }
    });
  });
})();
