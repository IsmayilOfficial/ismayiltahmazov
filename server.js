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

app.use((_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening at http://${HOST}:${PORT}`);
});
