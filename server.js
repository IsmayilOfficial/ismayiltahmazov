import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const publicDir = path.join(__dirname, 'public');
const readmePath = path.join(__dirname, 'README.md');
const dataDir = path.join(__dirname, 'data');
const contactsFilePath = path.join(dataDir, 'messages.json');
const adminFilePath = path.join(dataDir, 'admin.json');

const GITHUB_USERNAME = 'IsmayilOfficial';
const CACHE_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

let statsCache = null;
let statsCacheExpiresAt = 0;
let activityCache = null;
let activityCacheExpiresAt = 0;
let projectsCache = null;
let projectsCacheExpiresAt = 0;
let reposCache = null;
let reposCacheExpiresAt = 0;
const repoReadmeCache = new Map();

const adminSessions = new Map();
const loginAttempts = new Map();

function decodeHtmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&middot;/g, '·')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&');
}

function stripTags(str) {
  return decodeHtmlEntities(String(str || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseAtomActivity(xml) {
  const entryMatches = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const events = [];

  for (const match of entryMatches) {
    const raw = match[1];
    const idRaw = (raw.match(/<id>([^<]+)<\/id>/) || [])[1] || '';
    const rawKind = (idRaw.match(/tag:github\.com,\d+:([^/<]+)/) || [])[1] || 'event';
    const publishedRaw =
      (raw.match(/<published>([^<]+)<\/published>/) || [])[1] ||
      (raw.match(/<updated>([^<]+)<\/updated>/) || [])[1] ||
      '';
    const href = (raw.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
    const titleText = stripTags((raw.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '');
    const contentEncoded = (raw.match(/<content[^>]*>([\s\S]*?)<\/content>/) || [])[1] || '';
    const contentHtml = decodeHtmlEntities(contentEncoded);

    const parsedDate = Date.parse(publishedRaw);
    const publishedAt = Number.isNaN(parsedDate)
      ? new Date().toISOString()
      : new Date(parsedDate).toISOString();

    const repoHrefMatch = contentHtml.match(/href="\/([^/"]+\/[^/"]+)"/);
    const hrefRepoMatch = href.match(/https:\/\/github\.com\/([^/]+\/[^/]+)/);
    const repo =
      (hrefRepoMatch && hrefRepoMatch[1]) ||
      (repoHrefMatch && repoHrefMatch[1]) ||
      GITHUB_USERNAME;
    const repoUrl = `https://github.com/${repo}`;

    const branchMatch = contentHtml.match(/class="branch-name"[^>]*>([^<]+)</);
    const branch = branchMatch ? stripTags(branchMatch[1]) : '';

    const commits = [];
    const commitRegex =
      /href="([^"]*\/commit\/([0-9a-f]{7,40}))"[^>]*>([0-9a-f]{7,12})<\/a>[\s\S]*?<blockquote>([\s\S]*?)<\/blockquote>/gi;
    for (const cMatch of contentHtml.matchAll(commitRegex)) {
      const commitPath = cMatch[1];
      const sha = cMatch[3];
      const message = stripTags(cMatch[4]);
      const commitUrl = commitPath.startsWith('http')
        ? commitPath
        : `https://github.com${commitPath}`;
      if (message || sha) {
        commits.push({ sha, url: commitUrl, message: message || 'Commit pushed' });
      }
    }

    let kind = 'other';
    let typeLabel = 'Activity';
    let summary = titleText.replace(new RegExp(`^${GITHUB_USERNAME}\\s+`, 'i'), '') || 'GitHub activity';

    if (rawKind === 'push') {
      kind = 'push';
      typeLabel = 'Push';
      const countMatch = contentHtml.match(/(\d+)\s+commits?\s+to/i);
      const commitCount = countMatch ? Number(countMatch[1]) : commits.length || 1;
      const noun = commitCount === 1 ? 'commit' : 'commits';
      summary = branch
        ? `Pushed ${commitCount} ${noun} to ${branch}`
        : `Pushed ${commitCount} ${noun}`;
    } else if (rawKind === 'pull_request' || rawKind === 'pull_request_review') {
      kind = 'pr';
      typeLabel = rawKind === 'pull_request_review' ? 'PR Review' : 'Pull Request';
      summary = titleText.replace(new RegExp(`^${GITHUB_USERNAME}\\s+`, 'i'), '') || 'Pull request activity';
    } else if (
      rawKind === 'visibility_repo' ||
      rawKind === 'create' ||
      rawKind === 'fork' ||
      rawKind === 'release'
    ) {
      kind = 'repo';
      typeLabel =
        rawKind === 'visibility_repo'
          ? 'Public Repo'
          : rawKind === 'release'
            ? 'Release'
            : rawKind === 'fork'
              ? 'Fork'
              : 'Branch / Repo';
      if (rawKind === 'visibility_repo') {
        summary = 'Made repository public';
      } else {
        summary = titleText.replace(new RegExp(`^${GITHUB_USERNAME}\\s+`, 'i'), '') || typeLabel;
      }
    } else if (rawKind === 'issues' || rawKind === 'issue_comment') {
      kind = 'pr';
      typeLabel = 'Issue';
    }

    const descMatch = contentHtml.match(/class="[^"]*repo-description[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    const repoDescription = descMatch ? stripTags(descMatch[1]) : '';

    events.push({
      id: idRaw || `${rawKind}_${publishedAt}_${repo}`,
      kind,
      typeLabel,
      repo,
      repoUrl,
      branch,
      url: href || repoUrl,
      summary,
      repoDescription,
      commits: commits.slice(0, 3),
      publishedAt,
    });
  }

  events.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return events.slice(0, 24);
}

function normalizeRestEvents(items) {
  if (!Array.isArray(items)) return [];
  const events = [];

  for (const ev of items) {
    if (!ev || typeof ev !== 'object') continue;
    const repo = ev.repo?.name || GITHUB_USERNAME;
    const repoUrl = `https://github.com/${repo}`;
    const publishedAt = ev.created_at || new Date().toISOString();
    const payload = ev.payload || {};

    let kind = 'other';
    let typeLabel = ev.type || 'Activity';
    let branch = '';
    let url = repoUrl;
    let summary = 'GitHub activity';
    let commits = [];

    if (ev.type === 'PushEvent') {
      kind = 'push';
      typeLabel = 'Push';
      branch = typeof payload.ref === 'string' ? payload.ref.replace(/^refs\/heads\//, '') : '';
      const rawCommits = Array.isArray(payload.commits) ? payload.commits : [];
      const count = payload.size || rawCommits.length || 1;
      summary = branch
        ? `Pushed ${count} ${count === 1 ? 'commit' : 'commits'} to ${branch}`
        : `Pushed ${count} ${count === 1 ? 'commit' : 'commits'}`;
      commits = rawCommits.slice(0, 3).map((c) => ({
        sha: String(c.sha || '').slice(0, 7),
        url: `${repoUrl}/commit/${c.sha}`,
        message: String(c.message || '').split('\n')[0],
      }));
      if (payload.head) {
        url = `${repoUrl}/commit/${payload.head}`;
      }
    } else if (ev.type === 'PullRequestEvent' || ev.type === 'PullRequestReviewEvent') {
      kind = 'pr';
      typeLabel = ev.type === 'PullRequestReviewEvent' ? 'PR Review' : 'Pull Request';
      const pr = payload.pull_request || {};
      const action = payload.action || 'updated';
      const prNum = pr.number ? `#${pr.number}` : '';
      summary = `${action.charAt(0).toUpperCase() + action.slice(1)} pull request ${prNum}`.trim();
      url = pr.html_url || repoUrl;
      if (pr.title) {
        commits = [{ sha: prNum || 'PR', url, message: pr.title }];
      }
    } else if (ev.type === 'CreateEvent' || ev.type === 'PublicEvent' || ev.type === 'ReleaseEvent') {
      kind = 'repo';
      typeLabel =
        ev.type === 'PublicEvent'
          ? 'Public Repo'
          : ev.type === 'ReleaseEvent'
            ? 'Release'
            : 'Created';
      summary =
        ev.type === 'PublicEvent'
          ? 'Made repository public'
          : ev.type === 'ReleaseEvent'
            ? `Published release ${payload.release?.tag_name || ''}`.trim()
            : `Created ${payload.ref_type || 'repository'}${payload.ref ? ` ${payload.ref}` : ''}`;
      url = payload.release?.html_url || repoUrl;
    }

    events.push({
      id: String(ev.id || `${ev.type}_${publishedAt}`),
      kind,
      typeLabel,
      repo,
      repoUrl,
      branch,
      url,
      summary,
      repoDescription: '',
      commits,
      publishedAt,
    });
  }

  events.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return events.slice(0, 24);
}

async function fetchGitHubActivity(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && activityCache && now < activityCacheExpiresAt) {
    return activityCache;
  }

  const headers = {
    'User-Agent': 'ismayiltahmazov-readme-viewer',
  };

  let events = [];
  let source = 'github-atom';

  try {
    const atomRes = await fetch(`https://github.com/${GITHUB_USERNAME}.atom`, { headers });
    if (atomRes.ok) {
      const xml = await atomRes.text();
      events = parseAtomActivity(xml);
    }
  } catch {
    // Fall back to REST API below
  }

  if (!events.length) {
    source = 'github-rest';
    const restRes = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`,
      {
        headers: {
          ...headers,
          Accept: 'application/vnd.github+json',
        },
      }
    );
    if (!restRes.ok) {
      throw new Error(`GitHub activity request failed (${restRes.status})`);
    }
    const rawItems = await restRes.json();
    events = normalizeRestEvents(rawItems);
  }

  const payload = {
    username: GITHUB_USERNAME,
    source,
    events,
    updatedAt: new Date().toISOString(),
  };

  activityCache = payload;
  activityCacheExpiresAt = now + CACHE_TTL_MS;
  return payload;
}

function computeStreaks(days) {
  let longestStreak = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;

  for (const day of days) {
    if (day.count > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longestStreak) {
        longestStreak = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  let currentStreak = 0;
  let currentStart = null;
  let currentEnd = null;
  let idx = days.length - 1;

  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }

  if (idx >= 0 && days[idx].count > 0) {
    currentEnd = days[idx].date;
    while (idx >= 0 && days[idx].count > 0) {
      currentStart = days[idx].date;
      currentStreak += 1;
      idx -= 1;
    }
  }

  return {
    currentStreak,
    currentStart,
    currentEnd,
    longestStreak,
    longestStart,
    longestEnd,
  };
}

function parseContributions(html) {
  const tdMatches = [...html.matchAll(/<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)];
  const tooltipById = new Map();

  for (const match of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g)) {
    tooltipById.set(match[1], match[2].replace(/\s+/g, ' ').trim());
  }

  const days = tdMatches
    .map((match) => {
      const tag = match[0];
      const date = match[1];
      const id = tag.match(/id="([^"]+)"/)?.[1] || '';
      const level = Number(tag.match(/data-level="(\d+)"/)?.[1] || 0);
      const tip = tooltipById.get(id) || '';
      const countMatch = tip.match(/^(\d+)\s+contribution/);
      const count = countMatch ? Number(countMatch[1]) : 0;
      return { date, level, count };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalContributions = days.reduce((sum, day) => sum + day.count, 0);
  const streaks = computeStreaks(days);

  return { days, totalContributions, ...streaks };
}

async function fetchGitHubStats() {
  const now = Date.now();
  if (statsCache && now < statsCacheExpiresAt) {
    return statsCache;
  }

  const headers = {
    'User-Agent': 'ismayiltahmazov-readme-viewer',
    Accept: 'application/vnd.github+json',
  };

  const [userRes, contribRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers }),
    fetch(`https://github.com/users/${GITHUB_USERNAME}/contributions`, {
      headers: { 'User-Agent': 'ismayiltahmazov-readme-viewer' },
    }),
  ]);

  if (!contribRes.ok) {
    throw new Error(`GitHub contributions request failed (${contribRes.status})`);
  }

  const contribHtml = await contribRes.text();

  let username = GITHUB_USERNAME;
  let publicRepos = 0;
  let followers = 0;
  let following = 0;
  let totalStars = 0;
  let totalForks = 0;
  const langCounts = new Map();

  if (userRes.ok) {
    const user = await userRes.json();
    username = user.login || GITHUB_USERNAME;
    publicRepos = user.public_repos ?? 0;
    followers = user.followers ?? 0;
    following = user.following ?? 0;

    const totalPages = Math.min(Math.ceil((publicRepos || 100) / 100), 5);
    const repoPages = await Promise.all(
      Array.from({ length: Math.max(totalPages, 1) }, (_, idx) =>
        fetch(
          `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&page=${idx + 1}&type=owner`,
          { headers }
        ).then((r) => (r.ok ? r.json() : []))
      )
    );

    const repos = repoPages.flat().filter((r) => r && typeof r === 'object');
    if (repos.length) {
      publicRepos = publicRepos || repos.length;
      totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
      totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);
      for (const repo of repos) {
        if (repo.language) {
          langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
        }
      }
    }
  }

  if (!langCounts.size) {
    const webHeaders = { 'User-Agent': 'ismayiltahmazov-readme-viewer' };
    const [profileHtml, ...repoHtmlPages] = await Promise.all([
      fetch(`https://github.com/${GITHUB_USERNAME}`, { headers: webHeaders }).then((r) =>
        r.ok ? r.text() : ''
      ),
      ...[1, 2, 3, 4, 5].map((p) =>
        fetch(`https://github.com/${GITHUB_USERNAME}?tab=repositories&page=${p}`, {
          headers: webHeaders,
        }).then((r) => (r.ok ? r.text() : ''))
      ),
    ]);

    const repoCounterMatch =
      repoHtmlPages[0].match(/Repositories[\s\S]{0,140}?class="Counter"[^>]*>([\d,]+)</) ||
      profileHtml.match(/Repositories[\s\S]{0,140}?class="Counter"[^>]*>([\d,]+)</);
    if (repoCounterMatch) {
      publicRepos = Number(repoCounterMatch[1].replace(/,/g, '')) || publicRepos;
    }

    const followersMatch = profileHtml.match(
      /href="[^"]*\?tab=followers"[\s\S]{0,120}?class="text-bold[^"]*"[^>]*>([\d,]+)</
    );
    if (followersMatch) {
      followers = Number(followersMatch[1].replace(/,/g, '')) || followers;
    }

    const starsMatch = profileHtml.match(
      /href="[^"]*\?tab=stars"[\s\S]{0,120}?class="Counter"[^>]*>([\d,]+)</
    );
    if (starsMatch) {
      totalStars = Number(starsMatch[1].replace(/,/g, '')) || totalStars;
    }

    for (const html of repoHtmlPages) {
      if (!html) continue;
      for (const m of html.matchAll(/itemprop="programmingLanguage">([^<]+)</g)) {
        const lang = m[1].trim();
        if (lang) {
          langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
        }
      }
      for (const m of html.matchAll(/aria-label="(\d+)\s+users?\s+starred this repository"/gi)) {
        totalStars += Number(m[1]) || 0;
      }
    }
  }

  const totalTaggedRepos = [...langCounts.values()].reduce((a, b) => a + b, 0) || 1;
  const allLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percent: Math.round((count / totalTaggedRepos) * 1000) / 10,
    }));
  const topLanguages = allLanguages.slice(0, 5);

  const contributions = parseContributions(contribHtml);

  const payload = {
    username,
    publicRepos: publicRepos || 142,
    followers,
    following,
    totalStars: totalStars || 9,
    totalForks,
    topLanguages,
    allLanguages,
    ...contributions,
    updatedAt: new Date().toISOString(),
  };

  statsCache = payload;
  statsCacheExpiresAt = now + CACHE_TTL_MS;
  return payload;
}

const FEATURED_PROJECTS_SEED = [
  {
    id: 'ISIPlay-iOS',
    title: 'ISIPlay-iOS',
    repo: 'IsmayilOfficial/ISIPlay-iOS',
    category: 'mobile',
    role: 'Creator & Frontend / Mobile UI Developer',
    summary:
      'Interactive iOS interface and app emulator built for the browser with responsive touch-style navigation.',
    problem:
      'Demonstrating mobile app flows and iOS interaction patterns directly in a browser without requiring Xcode or TestFlight installation.',
    solution:
      'Built a lightweight web-based iOS shell featuring familiar home-screen ergonomics, interactive app launching, and touch-friendly transitions.',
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
  {
    id: 'SwiftUI-Weather',
    title: 'SwiftUI-Weather',
    repo: 'IsmayilOfficial/SwiftUI-Weather',
    category: 'mobile',
    role: 'iOS Developer',
    summary:
      'Native iOS weather forecast application crafted with declarative SwiftUI views, day/night themes, and multi-day cards.',
    problem:
      'Translating live-feeling forecast data into clean, glanceable native iOS screens with smooth visual state changes.',
    solution:
      'Composed modular SwiftUI view hierarchies with reusable forecast tiles, adaptive SF Symbols, and instant day/night mode switching.',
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
  {
    id: 'simpleFlutterExamApp',
    title: 'simpleFlutterExamApp',
    repo: 'IsmayilOfficial/simpleFlutterExamApp',
    category: 'mobile',
    role: 'Flutter Developer',
    summary:
      'Cross-platform mobile quiz and exam practice application built with Flutter widgets and state-driven scoring.',
    problem:
      'Giving learners a focused mobile interface to step through exam questions, verify choices, and track progress without distractions.',
    solution:
      'Implemented a Dart/Flutter application with clean widget separation, reactive score tracking, and instant answer feedback flows.',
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
  {
    id: 'Nigar-headhunter',
    title: 'Nigar-headhunter',
    repo: 'IsmayilOfficial/Nigar-headhunter',
    category: 'web',
    role: 'Full-Stack Web Developer',
    summary:
      'AI career assistant web app featuring ATS-friendly CV generation, vacancy matching, and interview preparation.',
    problem:
      'Job seekers spend hours rewriting CVs for each role and preparing unstructured answers for screening interviews.',
    solution:
      'Created a TypeScript and React web application combining structured resume workflows with AI-assisted vacancy matching and interview prep.',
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
  {
    id: 'KinoVault',
    title: 'KinoVault',
    repo: 'IsmayilOfficial/KinoVault',
    category: 'web',
    role: 'Frontend / Full-Stack Developer',
    summary:
      'Online cinema web application for browsing film catalogs, filtering genres, and exploring movie details.',
    problem:
      'Browsing large media catalogs quickly requires intuitive filtering, strong visual hierarchy, and crisp detail views.',
    solution:
      'Engineered a responsive web catalog supporting genre discovery, poster-first card grids, and rich detail views for individual titles.',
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
  {
    id: 'FMdataA',
    title: 'FMdataA',
    repo: 'IsmayilOfficial/FMdataA',
    category: 'web',
    role: 'Full-Stack Web Developer',
    summary:
      'Lightweight BI & data analytics web app supporting CSV/Excel import, cross-filtered charts, and automated insights.',
    problem:
      'Inspecting spreadsheets and spotting trends often forces teams into heavy BI tooling for quick exploratory analysis.',
    solution:
      'Built a browser-friendly analytics tool for ingesting tabular files, cross-filtering visual metrics, and surfacing clear summary insights.',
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
];

async function enrichProject(project) {
  const apiHeaders = {
    'User-Agent': 'ismayiltahmazov-readme-viewer',
    Accept: 'application/vnd.github+json',
  };
  const webHeaders = {
    'User-Agent': 'ismayiltahmazov-readme-viewer',
  };

  let stars = 0;
  let forks = 0;
  let updatedAt = '';
  let latestCommit = null;
  let primaryLanguage = project.tech[0] || '';
  let defaultBranch = 'main';
  let license = '';
  let topics = [];
  let synced = false;

  try {
    const res = await fetch(`https://api.github.com/repos/${project.repo}`, { headers: apiHeaders });
    if (res.ok) {
      const repoData = await res.json();
      stars = Number(repoData.stargazers_count) || 0;
      forks = Number(repoData.forks_count) || 0;
      updatedAt = repoData.pushed_at || repoData.updated_at || '';
      primaryLanguage = repoData.language || primaryLanguage;
      defaultBranch = repoData.default_branch || defaultBranch;
      license = repoData.license?.spdx_id || '';
      topics = Array.isArray(repoData.topics) ? repoData.topics.slice(0, 6) : [];
      synced = true;
    }
  } catch {
    // Fall back to GitHub HTML + Atom below
  }

  try {
    const [atomRes, htmlRes] = await Promise.all([
      fetch(`https://github.com/${project.repo}/commits.atom`, { headers: webHeaders }).then((r) =>
        r.ok ? r.text() : ''
      ),
      synced
        ? Promise.resolve('')
        : fetch(`https://github.com/${project.repo}`, { headers: webHeaders }).then((r) =>
            r.ok ? r.text() : ''
          ),
    ]);

    if (atomRes) {
      const entry = (atomRes.match(/<entry>([\s\S]*?)<\/entry>/) || [])[1] || '';
      if (entry) {
        const cDate = (entry.match(/<updated>([^<]+)<\/updated>/) || [])[1] || '';
        const cTitle = stripTags((entry.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '');
        const cHref = (entry.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
        const cSha = (cHref.match(/\/commit\/([0-9a-f]{7,40})/) || [])[1] || '';
        if (!updatedAt && cDate) updatedAt = cDate;
        if (cTitle) {
          latestCommit = {
            sha: cSha ? cSha.slice(0, 7) : '',
            message: cTitle,
            url: cHref || project.repoUrl,
            date: cDate,
          };
        }
        synced = true;
      }
    }

    if (htmlRes) {
      const starMatch = htmlRes.match(/id="repo-stars-counter-star"[^>]*title="([\d,]+)"/);
      const forkMatch = htmlRes.match(/id="repo-network-counter"[^>]*title="([\d,]+)"/);
      if (starMatch) stars = Number(starMatch[1].replace(/,/g, '')) || stars;
      if (forkMatch) forks = Number(forkMatch[1].replace(/,/g, '')) || forks;
      synced = true;
    }
  } catch {
    // Keep curated project metadata if offline
  }

  return {
    ...project,
    stars,
    forks,
    updatedAt,
    latestCommit,
    primaryLanguage,
    defaultBranch,
    license,
    topics,
    synced,
  };
}

async function fetchFeaturedProjects(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && projectsCache && now < projectsCacheExpiresAt) {
    return projectsCache;
  }

  const projects = await Promise.all(FEATURED_PROJECTS_SEED.map((p) => enrichProject(p)));
  const payload = {
    username: GITHUB_USERNAME,
    projects,
    updatedAt: new Date().toISOString(),
  };

  projectsCache = payload;
  projectsCacheExpiresAt = now + CACHE_TTL_MS;
  return payload;
}

async function loadContactSubmissions() {
  try {
    const raw = await fs.readFile(contactsFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((m) => ({
      ...m,
      status: ['new', 'read', 'replied', 'archived'].includes(m.status) ? m.status : 'new',
      note: typeof m.note === 'string' ? m.note : '',
    }));
  } catch {
    return [];
  }
}

async function saveContactSubmissions(list) {
  await fs.mkdir(dataDir, { recursive: true });
  const trimmed = list.slice(0, 200);
  const tmpPath = `${contactsFilePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(trimmed, null, 2), 'utf-8');
  await fs.rename(tmpPath, contactsFilePath);
}

async function persistContactSubmission(entry) {
  const existing = await loadContactSubmissions();
  existing.unshift(entry);
  await saveContactSubmissions(existing);
}

async function loadAdminCredential() {
  try {
    const raw = await fs.readFile(adminFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveAdminCredential(password) {
  await fs.mkdir(dataDir, { recursive: true });
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const record = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  const tmpPath = `${adminFilePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(record, null, 2), 'utf-8');
  await fs.rename(tmpPath, adminFilePath);
}

function verifyPasswordHash(password, record) {
  if (!record || typeof record.salt !== 'string' || typeof record.hash !== 'string') {
    return false;
  }
  const derived = crypto.scryptSync(String(password), record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeEqualStrings(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [tok, meta] of adminSessions.entries()) {
    if (!meta || meta.expiresAt <= now) {
      adminSessions.delete(tok);
    }
  }
}

function issueAdminSession() {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  adminSessions.set(token, { expiresAt });
  return { token, expiresAt: new Date(expiresAt).toISOString() };
}

function checkLoginRateLimit(ip) {
  const key = String(ip || 'unknown');
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const recent = (loginAttempts.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 12) {
    return false;
  }
  recent.push(now);
  loginAttempts.set(key, recent);
  return true;
}

function clearLoginRateLimit(ip) {
  loginAttempts.delete(String(ip || 'unknown'));
}

async function forwardContactEmail(entry) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return false;

  const toEmail = (process.env.CONTACT_TO_EMAIL || 'tahmazov.ismayil@gmail.com').trim();
  const fromEmail = (process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev').trim();

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: entry.email,
      subject: `[Portfolio Contact] ${entry.subject}`,
      text: [
        `New message from ${entry.name} <${entry.email}>`,
        `Reference: ${entry.id}`,
        `Received: ${entry.receivedAt}`,
        '',
        entry.message,
      ].join('\n'),
    }),
  });

  return res.ok;
}

async function isAuthorizedAdmin(req) {
  pruneExpiredSessions();
  const envToken = (process.env.ADMIN_TOKEN || '').trim();
  const storedCred = envToken ? null : await loadAdminCredential();

  if (!envToken && !storedCred) {
    return { ok: false, status: 503, error: 'Admin inbox is not configured.' };
  }

  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }

  if (envToken && safeEqualStrings(token, envToken)) {
    return { ok: true, token };
  }

  const session = adminSessions.get(token);
  if (session && session.expiresAt > Date.now()) {
    return { ok: true, token };
  }

  return { ok: false, status: 401, error: 'Unauthorized' };
}

function parseRepoCountText(str) {
  const clean = String(str || '').replace(/,/g, '').trim();
  const m = clean.match(/([\d.]+)\s*([kKmM]?)/);
  if (!m) return 0;
  const num = parseFloat(m[1]);
  if (!Number.isFinite(num)) return 0;
  const unit = m[2].toLowerCase();
  if (unit === 'k') return Math.round(num * 1000);
  if (unit === 'm') return Math.round(num * 1000000);
  return Math.round(num);
}

function parseReposFromHtml(html) {
  const repos = [];
  const blockRe = /<li[^>]*itemprop="owns"[^>]*>([\s\S]*?)<\/li>/gi;
  let match;
  while ((match = blockRe.exec(html)) !== null) {
    const block = match[1];
    const nameMatch = block.match(/itemprop="name codeRepository"[^>]*>\s*([^<\s]+)\s*<\/a>/i);
    if (!nameMatch) continue;
    const name = decodeHtmlEntities(nameMatch[1].trim());
    const url = `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(name)}`;
    const descMatch = block.match(/itemprop="description"[^>]*>([\s\S]*?)<\/p>/i);
    const description = descMatch
      ? decodeHtmlEntities(descMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      : '';
    const langMatch = block.match(/itemprop="programmingLanguage"[^>]*>([^<]+)<\/span>/i);
    const language = langMatch ? decodeHtmlEntities(langMatch[1].trim()) : '';
    const colorMatch = block.match(/class="repo-language-color"[^>]*style="[^"]*background-color:\s*([^";]+)/i);
    const languageColor = colorMatch ? colorMatch[1].trim() : '';
    const starsMatch = block.match(/href="[^"]*\/stargazers"[^>]*>[\s\S]*?<\/svg>\s*([\d.,kKmM]+)\s*<\/a>/i);
    const forksMatch = block.match(/href="[^"]*\/forks"[^>]*>[\s\S]*?<\/svg>\s*([\d.,kKmM]+)\s*<\/a>/i);
    const timeMatch = block.match(/<relative-time[^>]*datetime="([^"]+)"/i);
    const isFork = /Forked from/i.test(block);
    const topics = [];
    const topicRe = /class="topic-tag[^"]*"[^>]*>\s*([^<]+?)\s*<\/a>/gi;
    let tm;
    while ((tm = topicRe.exec(block)) !== null) {
      const t = decodeHtmlEntities(tm[1].trim());
      if (t) topics.push(t);
    }

    repos.push({
      name,
      description,
      language,
      languageColor,
      stars: starsMatch ? parseRepoCountText(starsMatch[1]) : 0,
      forks: forksMatch ? parseRepoCountText(forksMatch[1]) : 0,
      updatedAt: timeMatch ? timeMatch[1] : null,
      isFork,
      topics,
      url,
    });
  }
  return repos;
}

async function fetchAllGitHubRepos(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && reposCache && now < reposCacheExpiresAt) {
    return reposCache;
  }

  const seen = new Map();
  let source = 'github-api';

  // 1. Try GitHub REST API first (up to 3 pages = 300 repos)
  try {
    const headers = {
      'User-Agent': 'ismayiltahmazov-readme-viewer',
      Accept: 'application/vnd.github+json',
    };
    for (let page = 1; page <= 3; page += 1) {
      const apiRes = await fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100&page=${page}`,
        { headers }
      );
      if (!apiRes.ok) {
        throw new Error(`REST API ${apiRes.status}`);
      }
      const list = await apiRes.json();
      if (!Array.isArray(list) || list.length === 0) break;
      for (const r of list) {
        if (!r || !r.name) continue;
        seen.set(r.name.toLowerCase(), {
          name: r.name,
          description: r.description || '',
          language: r.language || '',
          languageColor: '',
          stars: Number(r.stargazers_count) || 0,
          forks: Number(r.forks_count) || 0,
          updatedAt: r.pushed_at || r.updated_at || null,
          isFork: Boolean(r.fork),
          topics: Array.isArray(r.topics) ? r.topics : [],
          url: r.html_url || `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(r.name)}`,
        });
      }
      if (list.length < 100) break;
    }
  } catch {
    // 2. Fallback: scrape paginated public GitHub repositories HTML
    source = 'github-html';
    seen.clear();
    const htmlHeaders = {
      'User-Agent': 'Mozilla/5.0 (compatible; ismayiltahmazov-readme-viewer/1.0)',
      Accept: 'text/html',
    };
    for (let page = 1; page <= 6; page += 1) {
      const pageRes = await fetch(
        `https://github.com/${GITHUB_USERNAME}?tab=repositories&type=public&sort=pushed&page=${page}`,
        { headers: htmlHeaders }
      );
      if (!pageRes.ok) break;
      const html = await pageRes.text();
      const parsed = parseReposFromHtml(html);
      if (parsed.length === 0) break;
      for (const r of parsed) {
        seen.set(r.name.toLowerCase(), r);
      }
      if (!/class="next_page"[^>]*href=/i.test(html)) break;
    }
  }

  const repos = Array.from(seen.values()).sort((a, b) => {
    const ta = a.updatedAt ? Date.parse(a.updatedAt) : 0;
    const tb = b.updatedAt ? Date.parse(b.updatedAt) : 0;
    return tb - ta;
  });

  if (repos.length === 0) {
    throw new Error('Unable to load GitHub repositories right now.');
  }

  const langCounts = {};
  for (const r of repos) {
    if (r.language) {
      langCounts[r.language] = (langCounts[r.language] || 0) + 1;
    }
  }
  const languages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  const payload = {
    username: GITHUB_USERNAME,
    source,
    totalCount: repos.length,
    languages,
    repos,
    updatedAt: new Date().toISOString(),
  };

  reposCache = payload;
  reposCacheExpiresAt = now + CACHE_TTL_MS;
  return payload;
}

app.use(express.json({ limit: '32kb' }));
app.use(express.static(publicDir));

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const trimmedSubject = typeof subject === 'string' ? subject.trim() : '';
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const entry = {
    id: `msg_${Date.now()}`,
    name: trimmedName.slice(0, 120),
    email: trimmedEmail.slice(0, 160),
    subject: (trimmedSubject || 'Portfolio Inquiry').slice(0, 160),
    message: trimmedMessage.slice(0, 4000),
    status: 'new',
    note: '',
    receivedAt: new Date().toISOString(),
  };

  let emailed = false;
  try {
    await persistContactSubmission(entry);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? 'Unable to save message right now.' : 'Storage error.',
    });
    return;
  }

  try {
    emailed = await forwardContactEmail(entry);
  } catch {
    emailed = false;
  }

  res.status(201).json({
    ok: true,
    id: entry.id,
    receivedAt: entry.receivedAt,
    persisted: true,
    emailed,
  });
});

app.get('/api/admin/status', async (req, res) => {
  pruneExpiredSessions();
  const envManaged = Boolean((process.env.ADMIN_TOKEN || '').trim());
  const storedCred = envManaged ? null : await loadAdminCredential();
  const configured = envManaged || Boolean(storedCred);
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const authenticated =
    configured &&
    Boolean(token) &&
    ((envManaged && safeEqualStrings(token, (process.env.ADMIN_TOKEN || '').trim())) ||
      (adminSessions.has(token) && adminSessions.get(token).expiresAt > Date.now()));

  res.json({
    configured,
    envManaged,
    needsSetup: !configured,
    authenticated,
  });
});

app.post('/api/admin/setup', async (req, res) => {
  const envManaged = Boolean((process.env.ADMIN_TOKEN || '').trim());
  if (envManaged) {
    res.status(409).json({ error: 'Inbox passphrase is already managed by server settings.' });
    return;
  }
  const existing = await loadAdminCredential();
  if (existing) {
    res.status(409).json({ error: 'Admin password has already been configured.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }
  await saveAdminCredential(password);
  const session = issueAdminSession();
  res.status(201).json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
  });
});

app.post('/api/admin/login', async (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  if (!checkLoginRateLimit(ip)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait and try again.' });
    return;
  }

  const secret = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (!secret) {
    res.status(400).json({ error: 'Password or admin token is required.' });
    return;
  }

  const envToken = (process.env.ADMIN_TOKEN || '').trim();
  if (envToken) {
    if (!safeEqualStrings(secret, envToken)) {
      res.status(401).json({ error: 'Invalid admin token.' });
      return;
    }
    clearLoginRateLimit(ip);
    const session = issueAdminSession();
    res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    return;
  }

  const storedCred = await loadAdminCredential();
  if (!storedCred) {
    res.status(503).json({ error: 'Admin inbox is not set up yet.' });
    return;
  }
  if (!verifyPasswordHash(secret, storedCred)) {
    res.status(401).json({ error: 'Invalid password.' });
    return;
  }
  clearLoginRateLimit(ip);
  const session = issueAdminSession();
  res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
});

app.post('/api/admin/logout', (req, res) => {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token) adminSessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/contact/messages', async (req, res) => {
  const auth = await isAuthorizedAdmin(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }
  const messages = await loadContactSubmissions();
  res.json({ count: messages.length, messages });
});

app.patch('/api/contact/messages/:id', async (req, res) => {
  const auth = await isAuthorizedAdmin(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }
  const msgId = String(req.params.id || '').trim();
  if (!/^msg_\d+$/.test(msgId)) {
    res.status(400).json({ error: 'Invalid message ID.' });
    return;
  }
  const allowedStatuses = ['new', 'read', 'replied', 'archived'];
  const nextStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : undefined;
  const nextNote = typeof req.body?.note === 'string' ? req.body.note.slice(0, 1000) : undefined;

  if (nextStatus !== undefined && !allowedStatuses.includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid status value.' });
    return;
  }

  const messages = await loadContactSubmissions();
  const idx = messages.findIndex((m) => m.id === msgId);
  if (idx === -1) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }

  if (nextStatus !== undefined) messages[idx].status = nextStatus;
  if (nextNote !== undefined) messages[idx].note = nextNote;
  messages[idx].updatedAt = new Date().toISOString();

  await saveContactSubmissions(messages);
  res.json({ ok: true, message: messages[idx] });
});

app.delete('/api/contact/messages/:id', async (req, res) => {
  const auth = await isAuthorizedAdmin(req);
  if (!auth.ok) {
    res.status(auth.status).json({ error: auth.error });
    return;
  }
  const msgId = String(req.params.id || '').trim();
  if (!/^msg_\d+$/.test(msgId)) {
    res.status(400).json({ error: 'Invalid message ID.' });
    return;
  }
  const messages = await loadContactSubmissions();
  const filtered = messages.filter((m) => m.id !== msgId);
  if (filtered.length === messages.length) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  await saveContactSubmissions(filtered);
  res.json({ ok: true, deletedId: msgId });
});

app.get('/api/github-repos', async (req, res) => {
  const forceRefresh = req.query.refresh === '1';
  try {
    const data = await fetchAllGitHubRepos(forceRefresh);
    res.json(data);
  } catch (err) {
    if (reposCache) {
      res.json(reposCache);
      return;
    }
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch GitHub repositories',
    });
  }
});

async function fetchRepoDetailsAndReadme(repoName, forceRefresh = false) {
  const key = repoName.toLowerCase();
  const now = Date.now();
  const cached = repoReadmeCache.get(key);
  if (!forceRefresh && cached && now < cached.expiresAt) {
    return cached.data;
  }

  const cachedRepoMeta = reposCache?.repos?.find((r) => r.name.toLowerCase() === key) || null;
  const apiHeaders = {
    'User-Agent': 'ismayiltahmazov-readme-viewer',
    Accept: 'application/vnd.github+json',
  };
  const webHeaders = {
    'User-Agent': 'ismayiltahmazov-readme-viewer',
  };

  let meta = {
    name: cachedRepoMeta?.name || repoName,
    description: cachedRepoMeta?.description || '',
    language: cachedRepoMeta?.language || '',
    stars: cachedRepoMeta?.stars ?? 0,
    forks: cachedRepoMeta?.forks ?? 0,
    defaultBranch: 'main',
    updatedAt: cachedRepoMeta?.updatedAt || '',
    topics: Array.isArray(cachedRepoMeta?.topics) ? cachedRepoMeta.topics : [],
    homepage: '',
    isFork: Boolean(cachedRepoMeta?.isFork),
    url: `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}`,
  };

  try {
    const metaRes = await fetch(
      `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}`,
      { headers: apiHeaders }
    );
    if (metaRes.ok) {
      const d = await metaRes.json();
      meta = {
        name: d.name || meta.name,
        description: d.description || meta.description,
        language: d.language || meta.language,
        stars: Number(d.stargazers_count) || 0,
        forks: Number(d.forks_count) || 0,
        defaultBranch: d.default_branch || 'main',
        updatedAt: d.pushed_at || d.updated_at || meta.updatedAt,
        topics: Array.isArray(d.topics) ? d.topics.slice(0, 8) : meta.topics,
        homepage: typeof d.homepage === 'string' ? d.homepage.trim() : '',
        isFork: Boolean(d.fork),
        url: d.html_url || meta.url,
      };
    }
  } catch {
    // Use cached/seed metadata if REST API is unreachable
  }

  let readme = '';
  let source = 'none';

  // 1. Try raw README via GitHub API raw endpoint
  try {
    const rawRes = await fetch(
      `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(meta.name)}/readme`,
      {
        headers: {
          'User-Agent': 'ismayiltahmazov-readme-viewer',
          Accept: 'application/vnd.github.raw+json',
        },
      }
    );
    if (rawRes.ok) {
      readme = await rawRes.text();
      source = 'github-api';
    }
  } catch {
    // Try raw.githubusercontent.com below
  }

  // 2. Fallback to raw.githubusercontent.com across common branch & filename variants
  if (!readme) {
    const branches = Array.from(new Set([meta.defaultBranch || 'main', 'main', 'master']));
    const candidates = ['README.md', 'readme.md', 'Readme.md'];
    for (const branch of branches) {
      if (readme) break;
      for (const file of candidates) {
        try {
          const r = await fetch(
            `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${encodeURIComponent(meta.name)}/${encodeURIComponent(branch)}/${file}`,
            { headers: webHeaders }
          );
          if (r.ok) {
            readme = await r.text();
            meta.defaultBranch = branch;
            source = 'raw-github';
            break;
          }
        } catch {
          // Continue to next candidate
        }
      }
    }
  }

  // 3. Fallback to GitHub repository HTML README article if raw fetch failed
  if (!readme) {
    try {
      const htmlRes = await fetch(
        `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(meta.name)}`,
        { headers: webHeaders }
      );
      if (htmlRes.ok) {
        const html = await htmlRes.text();
        const artMatch = html.match(/<article[^>]*class="[^"]*markdown-body[^"]*"[^>]*>([\s\S]*?)<\/article>/i);
        if (artMatch) {
          readme = stripTags(artMatch[1].replace(/<\/(p|li|h[1-6]|tr|div)>/gi, '\n'));
          source = 'github-html';
        }
      }
    } catch {
      // Leave readme empty
    }
  }

  const MAX_README_LEN = 64 * 1024;
  if (readme.length > MAX_README_LEN) {
    readme = `${readme.slice(0, MAX_README_LEN)}\n\n---\n*(Preview truncated at 64 KB)*`;
  }

  const payload = {
    ...meta,
    readme,
    hasReadme: readme.trim().length > 0,
    source,
    rawBaseUrl: `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${encodeURIComponent(meta.name)}/${encodeURIComponent(meta.defaultBranch || 'main')}/`,
    repoBaseUrl: `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(meta.name)}/blob/${encodeURIComponent(meta.defaultBranch || 'main')}/`,
    fetchedAt: new Date().toISOString(),
  };

  repoReadmeCache.set(key, {
    data: payload,
    expiresAt: now + CACHE_TTL_MS,
  });

  return payload;
}

app.get('/api/github-repo/:name/readme', async (req, res) => {
  const repoName = String(req.params.name || '').trim();
  if (!/^[a-zA-Z0-9._-]{1,100}$/.test(repoName)) {
    res.status(400).json({ error: 'Invalid repository name.' });
    return;
  }
  const forceRefresh = req.query.refresh === '1';
  try {
    const data = await fetchRepoDetailsAndReadme(repoName, forceRefresh);
    res.json(data);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch repository README',
    });
  }
});

app.get('/api/featured-projects', async (req, res) => {
  const forceRefresh = req.query.refresh === '1';
  try {
    const data = await fetchFeaturedProjects(forceRefresh);
    res.json(data);
  } catch (err) {
    if (projectsCache) {
      res.json(projectsCache);
      return;
    }
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch featured projects',
    });
  }
});

async function generateSyncedReadme() {
  const [statsRes, projectsRes] = await Promise.allSettled([
    statsCache ? Promise.resolve(statsCache) : fetchGitHubStats(),
    projectsCache ? Promise.resolve(projectsCache) : fetchFeaturedProjects(),
  ]);

  const stats = statsRes.status === 'fulfilled' && statsRes.value ? statsRes.value : null;
  const projects =
    projectsRes.status === 'fulfilled' && projectsRes.value && Array.isArray(projectsRes.value.projects)
      ? projectsRes.value.projects
      : FEATURED_PROJECTS_SEED;

  const publicRepos = stats?.publicRepos ?? 142;
  const totalStars = stats?.totalStars ?? 9;
  const totalContributions = stats?.totalContributions ?? 1625;
  const currentStreak = stats?.currentStreak ?? 30;
  const longestStreak = stats?.longestStreak ?? 30;
  const topLangLine = Array.isArray(stats?.topLanguages) && stats.topLanguages.length
    ? stats.topLanguages
        .slice(0, 5)
        .map((l) => `**${l.name}** (${l.percent}%)`)
        .join(' · ')
    : '**TypeScript** · **Jupyter Notebook** · **JavaScript** · **Kotlin** · **Swift**';

  const projectRows = projects
    .map((p) => {
      const typeLabel = p.category === 'mobile' ? 'Mobile' : 'Web';
      const techText = Array.isArray(p.tech) ? p.tech.join(' · ') : '';
      const starsNum = typeof p.stars === 'number' ? p.stars : 0;
      const links = [
        p.liveUrl ? `[Live Demo](${p.liveUrl})` : null,
        `[GitHub](${p.repoUrl})`,
      ]
        .filter(Boolean)
        .join(' · ');
      return `| **${p.title}** | ${typeLabel} | ${techText} | ⭐ ${starsNum} | ${links} |`;
    })
    .join('\n');

  const timestamp = new Date().toISOString().split('T')[0];

  const markdown = `# Ismayil Tahmazov
[![GitHub Badge](https://img.shields.io/badge/-@IsmayilOfficial-181717?style=flat-square&labelColor=181717&logo=github&logoColor=white)](https://github.com/IsmayilOfficial) [![Linkedin Badge](https://img.shields.io/badge/-ismayil--tahmazov-0A66C2?style=flat-square&logo=Linkedin&logoColor=white)](https://www.linkedin.com/in/ismayil-tahmazov-3bab17141/) [![Gmail Badge](https://img.shields.io/badge/-tahmazov.ismayil@gmail.com-c14438?style=flat-square&logo=Gmail&logoColor=white)](mailto:tahmazov.ismayil@gmail.com) [![Instagram Badge](https://img.shields.io/badge/-@ismayil__bey-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/ismayil_bey) [![Facebook Badge](https://img.shields.io/badge/-Facebook-1877F2?style=flat-square&logo=facebook&logoColor=white)](https://www.facebook.com/100007459174569)

I am a mobile developer with experience in the web application creation. I had contact with various technologies, such as Photoshop, Adobe XD, Figma, UI / UX, HTML, CSS, TypeScript, React Native, Node, React, with specialized full stack web training, but what really motivates me is mobile development with Flutter and Swift. Take a look at some of my projects!

- 🔭 I’m currently working on Mobile Apps
- 🌱 I’m currently learning Flutter for Android Apps and Swift for iOS
- 💬 Ask me about: tech, "flash" and "this is us" series
- ⚡ Languages: Swift, React, JavaScript, Flutter
- 🕵️‍hunting for bugs

## Live GitHub Snapshot (${timestamp})

- **Public Repositories:** ${publicRepos}
- **Total Stars:** ${totalStars}
- **Contributions (Past Year):** ${Number(totalContributions).toLocaleString()}
- **Streaks:** ${currentStreak}d current · ${longestStreak}d longest
- **Top Languages:** ${topLangLine}

## Skills & Proficiency

![TypeScript](https://img.shields.io/badge/TypeScript-90%25_Advanced-3178C6?style=flat-square&logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/React-88%25_Advanced-087EA4?style=flat-square&logo=react&logoColor=white) ![Flutter](https://img.shields.io/badge/Flutter-65%25_Learning-02569B?style=flat-square&logo=flutter&logoColor=white) ![Swift](https://img.shields.io/badge/Swift-60%25_Learning-F05138?style=flat-square&logo=swift&logoColor=white)

## Featured Projects

| Project | Type | Tech Stack | Stars | Links |
|---|---|---|---:|---|
${projectRows}

## Experience & Education

- **2023 – Present** · **Mobile App Developer (Flutter & Swift)** — Cross-platform Flutter/Dart apps and native Swift/SwiftUI iOS prototypes
- **Ongoing** · **Freelance Web Developer & QA Engineer** — Full-stack TypeScript, React, Node.js apps & Playwright/SQL testing
- **2021 – Present** · **IT Specialist, Efir-az MMC** — Windows infrastructure, LAN/WAN, Active Directory, GPO, and 1C support
- **2019 – 2021** · **Specialized Full-Stack Web & Mobile Training** — UI/UX (Figma, Adobe XD, Photoshop), React, React Native, Node.js, Kotlin & Java

## Certifications & Achievements

- **Flutter & Dart Mobile Development** (*Mobile Track · Verified*) — Cross-platform Android UI, quiz flows, and modular Dart architecture
- **Swift & SwiftUI iOS Engineering** (*iOS Track · Verified*) — Native iOS layouts, animated indicators, and weather interfaces
- **Specialized Full-Stack Web Training** (*2019 – 2021 · Verified*) — HTML5, CSS3, TypeScript, React, React Native, and Node.js
- **UI / UX & Interactive Prototyping** (*Completed*) — Design systems and wireframes with Figma, Adobe XD, and Photoshop
- **QA Engineering & Bug-Hunting Practice** (*Achievement*) — Edge-case validation, Playwright, Pytest, Postman, and SQL verification
- **${publicRepos} Public Repositories & ${currentStreak}-Day Streak** (*Milestone*) — ${Number(totalContributions).toLocaleString()} annual contributions on [\`@IsmayilOfficial\`](https://github.com/IsmayilOfficial)

---
⭐️ From [IsmayilOfficial](https://github.com/IsmayilOfficial) · Auto-synced snapshot (${timestamp})
`;

  return {
    markdown,
    generatedAt: new Date().toISOString(),
    stats: {
      publicRepos,
      totalStars,
      totalContributions,
      currentStreak,
    },
  };
}

app.get('/api/readme-sync', async (req, res) => {
  try {
    const result = await generateSyncedReadme();
    if (req.query.format === 'json') {
      res.json(result);
      return;
    }
    res.type('text/markdown; charset=utf-8').send(result.markdown);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to generate synced README',
    });
  }
});

app.get('/raw/readme', async (_req, res) => {
  try {
    const content = await fs.readFile(readmePath, 'utf-8');
    res.type('text/plain; charset=utf-8').send(content);
  } catch {
    res.status(404).type('text/plain; charset=utf-8').send('README.md not found');
  }
});

app.get('/api/github-stats', async (_req, res) => {
  try {
    const stats = await fetchGitHubStats();
    res.json(stats);
  } catch (err) {
    if (statsCache) {
      res.json(statsCache);
      return;
    }
    res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to fetch GitHub stats' });
  }
});

app.get('/api/github-activity', async (req, res) => {
  const forceRefresh = req.query.refresh === '1';
  try {
    const activity = await fetchGitHubActivity(forceRefresh);
    res.json(activity);
  } catch (err) {
    if (activityCache) {
      res.json(activityCache);
      return;
    }
    res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to fetch GitHub activity' });
  }
});

const CONTACT_PROFILE = {
  fullName: 'Ismayil Tahmazov',
  firstName: 'Ismayil',
  lastName: 'Tahmazov',
  title: 'Mobile & Full-Stack Web Developer',
  email: 'tahmazov.ismayil@gmail.com',
  github: 'https://github.com/IsmayilOfficial',
  linkedin: 'https://www.linkedin.com/in/ismayil-tahmazov-3bab17141/',
};

const CONTACT_VCARD = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  `N:${CONTACT_PROFILE.lastName};${CONTACT_PROFILE.firstName};;;`,
  `FN:${CONTACT_PROFILE.fullName}`,
  `TITLE:${CONTACT_PROFILE.title}`,
  `EMAIL;TYPE=INTERNET:${CONTACT_PROFILE.email}`,
  `URL;TYPE=GitHub:${CONTACT_PROFILE.github}`,
  `URL;TYPE=LinkedIn:${CONTACT_PROFILE.linkedin}`,
  'END:VCARD',
].join('\r\n');

const CONTACT_EMAIL_URI = `mailto:${CONTACT_PROFILE.email}`;
const qrCache = new Map();

async function getContactQr(format) {
  const normalized = format === 'email' ? 'email' : 'vcard';
  if (qrCache.has(normalized)) {
    return qrCache.get(normalized);
  }

  const payload = normalized === 'email' ? CONTACT_EMAIL_URI : CONTACT_VCARD;
  const qrOptions = {
    errorCorrectionLevel: 'M',
    margin: 2,
    color: {
      dark: '#1f2328',
      light: '#ffffff',
    },
  };

  const [svg, pngBuffer] = await Promise.all([
    QRCode.toString(payload, { ...qrOptions, type: 'svg' }),
    QRCode.toBuffer(payload, { ...qrOptions, type: 'png', width: 480 }),
  ]);

  const result = {
    format: normalized,
    payload,
    svg,
    pngBuffer,
  };
  qrCache.set(normalized, result);
  return result;
}

app.get('/api/contact-qr', async (req, res) => {
  const format = req.query.format === 'email' ? 'email' : 'vcard';
  const isDownload = req.query.download === '1';

  try {
    const qr = await getContactQr(format);
    if (isDownload) {
      const filename =
        format === 'email'
          ? 'ismayil-tahmazov-email-qr.png'
          : 'ismayil-tahmazov-contact-qr.png';
      res
        .status(200)
        .setHeader('Content-Type', 'image/png')
        .setHeader('Content-Disposition', `attachment; filename="${filename}"`)
        .setHeader('Cache-Control', 'public, max-age=86400')
        .send(qr.pngBuffer);
      return;
    }

    res
      .status(200)
      .setHeader('Cache-Control', 'public, max-age=86400')
      .json({
        format: qr.format,
        svg: qr.svg,
        payload: qr.payload,
        downloadUrl: `/api/contact-qr?format=${qr.format}&download=1`,
        vcardUrl: '/api/contact-vcard',
      });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to generate QR code',
    });
  }
});

app.get('/api/contact-vcard', (_req, res) => {
  res
    .status(200)
    .setHeader('Content-Type', 'text/vcard; charset=utf-8')
    .setHeader('Content-Disposition', 'attachment; filename="ismayil-tahmazov.vcf"')
    .setHeader('Cache-Control', 'public, max-age=86400')
    .send(CONTACT_VCARD);
});

app.use((_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening at http://${HOST}:${PORT}`);
});
