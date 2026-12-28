import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const publicDir = path.join(__dirname, 'public');
const readmePath = path.join(__dirname, 'README.md');

const GITHUB_USERNAME = 'IsmayilOfficial';
const CACHE_TTL_MS = 15 * 60 * 1000;

let statsCache = null;
let statsCacheExpiresAt = 0;
let activityCache = null;
let activityCacheExpiresAt = 0;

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

  if (!userRes.ok || !contribRes.ok) {
    throw new Error(`GitHub request failed (${userRes.status}/${contribRes.status})`);
  }

  const user = await userRes.json();
  const contribHtml = await contribRes.text();

  const totalPages = Math.min(Math.ceil((user.public_repos || 100) / 100), 5);
  const repoPages = await Promise.all(
    Array.from({ length: Math.max(totalPages, 1) }, (_, idx) =>
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&page=${idx + 1}&type=owner`,
        { headers }
      ).then((r) => (r.ok ? r.json() : []))
    )
  );

  const repos = repoPages.flat().filter((r) => r && typeof r === 'object');
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const langCounts = new Map();
  for (const repo of repos) {
    if (repo.language) {
      langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
    }
  }

  const totalTaggedRepos = [...langCounts.values()].reduce((a, b) => a + b, 0) || 1;
  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      count,
      percent: Math.round((count / totalTaggedRepos) * 1000) / 10,
    }));

  const contributions = parseContributions(contribHtml);

  const payload = {
    username: user.login || GITHUB_USERNAME,
    publicRepos: user.public_repos ?? repos.length,
    followers: user.followers ?? 0,
    following: user.following ?? 0,
    totalStars,
    totalForks,
    topLanguages,
    ...contributions,
    updatedAt: new Date().toISOString(),
  };

  statsCache = payload;
  statsCacheExpiresAt = now + CACHE_TTL_MS;
  return payload;
}

app.use(express.json({ limit: '32kb' }));
app.use(express.static(publicDir));

const contactSubmissions = [];

app.post('/api/contact', (req, res) => {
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
    receivedAt: new Date().toISOString(),
  };

  contactSubmissions.push(entry);
  if (contactSubmissions.length > 100) {
    contactSubmissions.shift();
  }

  res.status(201).json({ ok: true, id: entry.id, receivedAt: entry.receivedAt });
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

app.use((_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening at http://${HOST}:${PORT}`);
});
