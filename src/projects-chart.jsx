import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const TECH_COLORS_LIGHT = {
  TypeScript: '#3178c6',
  JavaScript: '#b89b00',
  HTML: '#e34c26',
  CSS: '#6f42c1',
  Swift: '#f05138',
  SwiftUI: '#0969da',
  iOS: '#57606a',
  Flutter: '#02569b',
  Dart: '#0175c2',
  Android: '#1f883d',
  React: '#0e7490',
  'AI / LLM': '#8250df',
};

const TECH_COLORS_DARK = {
  TypeScript: '#58a6ff',
  JavaScript: '#e3b341',
  HTML: '#f0883e',
  CSS: '#a371f7',
  Swift: '#ff7b72',
  SwiftUI: '#79c0ff',
  iOS: '#9ba4ae',
  Flutter: '#56d4dd',
  Dart: '#388bfd',
  Android: '#3fb950',
  React: '#61dafb',
  'AI / LLM': '#d2a8ff',
};

const CHART_I18N = {
  en: {
    title: 'Portfolio Breakdown',
    shownTpl: '{matched} of {total} shown',
    projectOne: 'project',
    projectMany: 'projects',
    categoryOne: 'category',
    categoryMany: 'categories',
    technologiesLabel: 'technologies',
    resetFilter: 'Reset filter',
    hint: 'Click a slice or bar to filter',
    byCategory: 'By category',
    shownWord: 'shown',
    techAcross: 'Technologies across projects',
    ofTotalSuffix: 'of total',
    filterAria: 'Filter by project category',
    categories: { mobile: 'Mobile', web: 'Web' },
  },
  az: {
    title: 'Portfel bölgüsü',
    shownTpl: '{total} layihədən {matched} göstərilir',
    projectOne: 'layihə',
    projectMany: 'layihə',
    categoryOne: 'kateqoriya',
    categoryMany: 'kateqoriya',
    technologiesLabel: 'texnologiya',
    resetFilter: 'Filtrləri sıfırla',
    hint: 'Süzmək üçün dilimə və ya sütuna klikləyin',
    byCategory: 'Kateqoriya üzrə',
    shownWord: 'göstərilir',
    techAcross: 'Layihələrdə istifadə olunan texnologiyalar',
    ofTotalSuffix: 'ümumi pay',
    filterAria: 'Kateqoriyaya görə süzün',
    categories: { mobile: 'Mobil', web: 'Veb' },
  },
  ru: {
    title: 'Структура портфолио',
    shownTpl: 'Показано {matched} из {total}',
    projectOne: 'проект',
    projectMany: 'проекта',
    categoryOne: 'категория',
    categoryMany: 'категории',
    technologiesLabel: 'технологий',
    resetFilter: 'Сбросить фильтр',
    hint: 'Нажмите на сектор или столбец для фильтрации',
    byCategory: 'По категориям',
    shownWord: 'показано',
    techAcross: 'Технологии в проектах',
    ofTotalSuffix: 'от всех',
    filterAria: 'Фильтр по категории проектов',
    categories: { mobile: 'Мобильные', web: 'Веб' },
  },
};

function getThemeMode() {
  return document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';
}

function getLangCode() {
  if (window.__portfolioI18n && typeof window.__portfolioI18n.getLang === 'function') {
    const code = window.__portfolioI18n.getLang();
    if (CHART_I18N[code]) return code;
  }
  const attr = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
  return CHART_I18N[attr] ? attr : 'en';
}

function getCategoryColor(category, theme) {
  if (category === 'mobile') {
    return theme === 'dark' ? '#58a6ff' : '#0969da';
  }
  if (category === 'web') {
    return theme === 'dark' ? '#3fb950' : '#1a7f37';
  }
  return theme === 'dark' ? '#9ba4ae' : '#57606a';
}

function getTechColor(tech, theme) {
  const map = theme === 'dark' ? TECH_COLORS_DARK : TECH_COLORS_LIGHT;
  if (map[tech]) return map[tech];
  return theme === 'dark' ? '#9ba4ae' : '#57606a';
}

function readProjectsFromDom() {
  const cards = Array.from(
    document.querySelectorAll('#projects-grid .project-card')
  );
  return cards.map((card) => {
    const id = card.getAttribute('data-project-id') || '';
    const title = (
      card.querySelector('.project-title-link')?.textContent || id
    ).trim();
    const category = (card.getAttribute('data-category') || 'other').toLowerCase();
    const tech = Array.from(card.querySelectorAll('.tech-badge'))
      .map((el) => el.textContent.trim())
      .filter(Boolean);
    return { id, title, category, tech };
  });
}

function readFilterStateFromDom() {
  const activeBtn = document.querySelector(
    '.project-filter-btn[data-filter][aria-pressed="true"]'
  );
  const activeCategory = activeBtn ? activeBtn.getAttribute('data-filter') || 'all' : 'all';
  const searchInput = document.getElementById('project-search');
  const query = searchInput ? searchInput.value.trim() : '';
  return { activeCategory, query };
}

function triggerCategoryFilter(nextCategory) {
  const btn = document.querySelector(
    `.project-filter-btn[data-filter="${nextCategory}"]`
  );
  if (btn) btn.click();
}

function triggerSearchFilter(nextQuery) {
  const searchInput = document.getElementById('project-search');
  if (!searchInput) return;
  searchInput.value = nextQuery;
  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
}

function formatProjectCount(count, copy, lang) {
  if (lang === 'ru') {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} проект`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return `${count} проекта`;
    }
    return `${count} проектов`;
  }
  return `${count} ${count === 1 ? copy.projectOne : copy.projectMany}`;
}

function CategoryTooltip({ active, payload, totalProjects, copy, lang }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  const pct =
    totalProjects > 0 ? Math.round((item.value / totalProjects) * 100) : 0;

  return (
    <div className="proj-chart-tooltip">
      <div className="proj-chart-tooltip-title">{item.name}</div>
      <div className="proj-chart-tooltip-metric">
        {formatProjectCount(item.value, copy, lang)} · {pct}%
      </div>
      {item.projects.length > 0 && (
        <div className="proj-chart-tooltip-list">
          {item.projects.join(', ')}
        </div>
      )}
    </div>
  );
}

function TechTooltip({ active, payload, totalProjects, copy, lang }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  const pct =
    totalProjects > 0 ? Math.round((item.count / totalProjects) * 100) : 0;

  return (
    <div className="proj-chart-tooltip">
      <div className="proj-chart-tooltip-title">{item.name}</div>
      <div className="proj-chart-tooltip-metric">
        {formatProjectCount(item.count, copy, lang)} · {pct}% {copy.ofTotalSuffix}
      </div>
      {item.projects.length > 0 && (
        <div className="proj-chart-tooltip-list">
          {item.projects.join(', ')}
        </div>
      )}
    </div>
  );
}

function ProjectsSummaryChart() {
  const [projects, setProjects] = useState(() => readProjectsFromDom());
  const [filterState, setFilterState] = useState(() =>
    readFilterStateFromDom()
  );
  const [theme, setTheme] = useState(() => getThemeMode());
  const [lang, setLang] = useState(() => getLangCode());

  const copy = CHART_I18N[lang] || CHART_I18N.en;

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(getThemeMode());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleLangChange(event) {
      const next = event && event.detail && event.detail.lang;
      if (next && CHART_I18N[next]) {
        setLang(next);
      } else {
        setLang(getLangCode());
      }
    }
    window.addEventListener('portfolio:lang-change', handleLangChange);
    return () =>
      window.removeEventListener('portfolio:lang-change', handleLangChange);
  }, []);

  useEffect(() => {
    function handleUpdate(event) {
      const detail = event && event.detail;
      if (detail && Array.isArray(detail.projects) && detail.projects.length > 0) {
        setProjects(detail.projects);
      } else {
        setProjects(readProjectsFromDom());
      }
      if (detail && detail.filterState) {
        setFilterState(detail.filterState);
      } else {
        setFilterState(readFilterStateFromDom());
      }
    }

    window.addEventListener('projects-chart:update', handleUpdate);
    return () =>
      window.removeEventListener('projects-chart:update', handleUpdate);
  }, []);

  const { categoryData, techData, matchedCount, uniqueTechCount } = useMemo(() => {
    const categoryBuckets = new Map();
    const techBuckets = new Map();
    const activeCat = (filterState.activeCategory || 'all').toLowerCase();
    const q = (filterState.query || '').trim().toLowerCase();

    let matches = 0;

    projects.forEach((p) => {
      const cat = (p.category || 'other').toLowerCase();
      const label =
        copy.categories[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
      const techs = Array.isArray(p.tech) ? p.tech : [];

      if (!categoryBuckets.has(cat)) {
        categoryBuckets.set(cat, {
          key: cat,
          name: label,
          value: 0,
          projects: [],
        });
      }
      const cBucket = categoryBuckets.get(cat);
      cBucket.value += 1;
      cBucket.projects.push(p.title || p.id);

      const matchesCategory = activeCat === 'all' || cat === activeCat;
      const matchesSearch =
        q.length === 0 ||
        (p.title || '').toLowerCase().includes(q) ||
        techs.some((t) => t.toLowerCase().includes(q));
      if (matchesCategory && matchesSearch) {
        matches += 1;
      }

      techs.forEach((t) => {
        const techName = String(t).trim();
        if (!techName) return;
        if (!techBuckets.has(techName)) {
          techBuckets.set(techName, {
            name: techName,
            count: 0,
            projects: [],
          });
        }
        const tBucket = techBuckets.get(techName);
        if (!tBucket.projects.includes(p.title || p.id)) {
          tBucket.count += 1;
          tBucket.projects.push(p.title || p.id);
        }
      });
    });

    const sortedCategories = Array.from(categoryBuckets.values()).sort(
      (a, b) => b.value - a.value || a.name.localeCompare(b.name)
    );

    const sortedTech = Array.from(techBuckets.values()).sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name)
    );

    return {
      categoryData: sortedCategories,
      techData: sortedTech,
      matchedCount: matches,
      uniqueTechCount: sortedTech.length,
    };
  }, [projects, filterState, copy]);

  const totalProjects = projects.length;
  const activeCat = (filterState.activeCategory || 'all').toLowerCase();
  const activeQuery = (filterState.query || '').trim().toLowerCase();
  const hasFilter = activeCat !== 'all' || activeQuery.length > 0;

  const axisColor = theme === 'dark' ? '#9ba4ae' : '#57606a';
  const gridColor = theme === 'dark' ? '#21262d' : '#eaeef2';
  const maxTechCount = Math.max(
    1,
    ...techData.map((d) => d.count)
  );
  const techChartHeight = Math.max(196, techData.length * 24 + 28);

  const handleCategoryClick = (data) => {
    const entry = data && data.payload && data.payload.key ? data.payload : data;
    if (!entry || !entry.key) return;
    const nextCat = activeCat === entry.key ? 'all' : entry.key;
    triggerCategoryFilter(nextCat);
  };

  const handleTechClick = (data) => {
    const entry = data && data.payload && data.payload.name ? data.payload : data;
    if (!entry || !entry.name) return;
    const targetLower = entry.name.toLowerCase();
    const nextQuery = activeQuery === targetLower ? '' : entry.name;
    triggerSearchFilter(nextQuery);
  };

  const handleClearFilters = () => {
    if (activeCat !== 'all') triggerCategoryFilter('all');
    if (activeQuery.length > 0) triggerSearchFilter('');
  };

  if (totalProjects === 0) return null;

  return (
    <div className="proj-chart-card">
      <div className="proj-chart-header">
        <div className="proj-chart-title-group">
          <h3 className="proj-chart-title">{copy.title}</h3>
          <p className="proj-chart-subtitle">
            <span>
              {hasFilter
                ? copy.shownTpl
                    .replace('{matched}', String(matchedCount))
                    .replace('{total}', String(totalProjects))
                : formatProjectCount(totalProjects, copy, lang)}
            </span>
            <span aria-hidden="true"> · </span>
            <span>
              {categoryData.length}{' '}
              {categoryData.length === 1 ? copy.categoryOne : copy.categoryMany}
            </span>
            <span aria-hidden="true"> · </span>
            <span>
              {uniqueTechCount} {copy.technologiesLabel}
            </span>
          </p>
        </div>
        <div className="proj-chart-actions">
          {hasFilter ? (
            <button
              type="button"
              className="proj-chart-reset"
              onClick={handleClearFilters}
            >
              {copy.resetFilter}
            </button>
          ) : (
            <span className="proj-chart-hint">{copy.hint}</span>
          )}
        </div>
      </div>

      <div className="proj-chart-grid">
        <div className="proj-chart-pane proj-chart-pane--donut">
          <div className="proj-chart-pane-label">{copy.byCategory}</div>
          <div className="proj-chart-donut-wrap">
            <ResponsiveContainer width="100%" height={204}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke={theme === 'dark' ? '#0d1117' : '#ffffff'}
                  strokeWidth={2}
                  onClick={handleCategoryClick}
                  style={{ cursor: 'pointer' }}
                  isAnimationActive={true}
                  animationDuration={350}
                >
                  {categoryData.map((entry) => {
                    const dimmed =
                      activeCat !== 'all' && activeCat !== entry.key;
                    return (
                      <Cell
                        key={entry.key}
                        fill={getCategoryColor(entry.key, theme)}
                        fillOpacity={dimmed ? 0.28 : 1}
                      />
                    );
                  })}
                </Pie>
                <Tooltip
                  content={
                    <CategoryTooltip
                      totalProjects={totalProjects}
                      copy={copy}
                      lang={lang}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="proj-chart-donut-center" aria-hidden="true">
              <span className="proj-chart-center-val">{matchedCount}</span>
              <span className="proj-chart-center-lbl">
                {hasFilter
                  ? copy.shownWord
                  : totalProjects === 1
                    ? copy.projectOne
                    : copy.projectMany}
              </span>
            </div>
          </div>

          <div className="proj-chart-legend" role="group" aria-label={copy.filterAria}>
            {categoryData.map((entry) => {
              const isSelected = activeCat === entry.key;
              const dimmed = activeCat !== 'all' && !isSelected;
              const pct =
                totalProjects > 0
                  ? Math.round((entry.value / totalProjects) * 100)
                  : 0;
              return (
                <button
                  key={entry.key}
                  type="button"
                  className={`proj-chart-legend-item${
                    isSelected ? ' is-active' : ''
                  }${dimmed ? ' is-dimmed' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleCategoryClick(entry)}
                >
                  <span
                    className="proj-chart-swatch"
                    style={{ backgroundColor: getCategoryColor(entry.key, theme) }}
                    aria-hidden="true"
                  />
                  <span className="proj-chart-legend-name">{entry.name}</span>
                  <span className="proj-chart-legend-meta">
                    {entry.value} ({pct}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="proj-chart-pane proj-chart-pane--bars">
          <div className="proj-chart-pane-label">{copy.techAcross}</div>
          <div
            className="proj-chart-bars-wrap"
            style={{ height: `${techChartHeight}px` }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={techData}
                layout="vertical"
                margin={{ top: 4, right: 20, bottom: 4, left: 4 }}
                barCategoryGap={5}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke={gridColor}
                  strokeDasharray="3 3"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  domain={[0, maxTechCount]}
                  ticks={Array.from(
                    { length: maxTechCount + 1 },
                    (_, i) => i
                  )}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={84}
                  tick={{ fill: theme === 'dark' ? '#e6edf3' : '#1f2328', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{
                    fill:
                      theme === 'dark'
                        ? 'rgba(139, 148, 158, 0.10)'
                        : 'rgba(208, 215, 222, 0.30)',
                  }}
                  content={
                    <TechTooltip
                      totalProjects={totalProjects}
                      copy={copy}
                      lang={lang}
                    />
                  }
                />
                <Bar
                  dataKey="count"
                  barSize={13}
                  radius={[0, 3, 3, 0]}
                  onClick={handleTechClick}
                  style={{ cursor: 'pointer' }}
                  isAnimationActive={true}
                  animationDuration={350}
                >
                  {techData.map((entry) => {
                    const isMatch =
                      activeQuery.length > 0 &&
                      entry.name.toLowerCase() === activeQuery;
                    const dimmed = activeQuery.length > 0 && !isMatch;
                    return (
                      <Cell
                        key={entry.name}
                        fill={getTechColor(entry.name, theme)}
                        fillOpacity={dimmed ? 0.25 : 1}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function mountChart() {
  const container = document.getElementById('projects-summary-chart');
  if (!container) return;
  const root = createRoot(container);
  root.render(<ProjectsSummaryChart />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountChart, { once: true });
} else {
  mountChart();
}
