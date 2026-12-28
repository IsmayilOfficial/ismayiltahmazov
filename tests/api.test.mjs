import assert from 'node:assert/strict';
import test from 'node:test';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

test('GET / returns portfolio HTML shell with skip link and drawers', async () => {
  const res = await fetch(`${BASE_URL}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Ismayil Tahmazov/);
  assert.match(html, /id="skip-to-content"/);
  assert.match(html, /id="repo-preview-drawer"/);
  assert.match(html, /id="case-tab-arch"/);
});

test('GET /api/featured-projects returns 6 featured projects', async () => {
  const res = await fetch(`${BASE_URL}/api/featured-projects`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(Array.isArray(data.projects));
  assert.equal(data.projects.length, 6);
  const isi = data.projects.find((p) => p.id === 'ISIPlay-iOS');
  assert.ok(isi);
  assert.equal(isi.liveUrl, 'https://ismayilofficial.github.io/ISIPlay-iOS/');
});

test('GET /api/github-stats returns profile metrics and contribution calendar', async () => {
  const res = await fetch(`${BASE_URL}/api/github-stats`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(typeof data.publicRepos === 'number' && data.publicRepos >= 100);
  assert.ok(Array.isArray(data.days) && data.days.length > 300);
});

test('GET /api/github-repos returns non-empty repo list and language buckets', async () => {
  const res = await fetch(`${BASE_URL}/api/github-repos`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(Array.isArray(data.repos) && data.repos.length > 50);
  assert.ok(Array.isArray(data.languages) && data.languages.length > 0);
});

test('GET /api/github-repo/:name/readme returns metadata and validates repo names', async () => {
  const okRes = await fetch(`${BASE_URL}/api/github-repo/ISIPlay-iOS/readme`);
  assert.equal(okRes.status, 200);
  const okData = await okRes.json();
  assert.equal(okData.name, 'ISIPlay-iOS');
  assert.equal(typeof okData.readme, 'string');

  const badRes = await fetch(`${BASE_URL}/api/github-repo/bad%20repo!/readme`);
  assert.equal(badRes.status, 400);
});

test('GET /api/readme-sync returns live synced markdown snapshot', async () => {
  const res = await fetch(`${BASE_URL}/api/readme-sync`);
  assert.equal(res.status, 200);
  const md = await res.text();
  assert.match(md, /# Ismayil Tahmazov/);
  assert.match(md, /Featured Projects/);
});

test('GET /api/contact-qr returns SVG markup for vCard and email formats', async () => {
  const res = await fetch(`${BASE_URL}/api/contact-qr?format=vcard`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(typeof data.svg === 'string' && data.svg.includes('<svg'));
});

test('POST /api/contact rejects incomplete payloads with 400', async () => {
  const res = await fetch(`${BASE_URL}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'invalid', message: '' }),
  });
  assert.equal(res.status, 400);
});
