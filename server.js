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

app.use(express.static(publicDir));

app.get('/raw/readme', async (_req, res) => {
  try {
    const content = await fs.readFile(readmePath, 'utf-8');
    res.type('text/plain; charset=utf-8').send(content);
  } catch {
    res.status(404).type('text/plain; charset=utf-8').send('README.md not found');
  }
});

app.use((_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening at http://${HOST}:${PORT}`);
});
