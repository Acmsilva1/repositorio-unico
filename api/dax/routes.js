import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../..', '.env') });

const MONOREPO_ROOT = path.resolve(__dirname, '../..');
const DATA_DIR = path.resolve(process.env.DAX_DATA_DIR || path.join(MONOREPO_ROOT, 'data', 'dax'));

const app = express();

const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://localhost:5190',
  'http://localhost:5191',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5190',
  'http://127.0.0.1:5191'
]);

app.use(
  cors({
    origin: (origin, callback) => {
      const isVercelPreview = !!origin && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);

      if (!origin || allowedOrigins.has(origin) || isVercelPreview) {
        callback(null, true);
        return;
      }

      callback(new Error('CORS origin blocked.'));
    }
  })
);

function readJson(fileName, fallback) {
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

app.get('/api/ping', (_req, res) => {
  res.json({
    status: 'online',
    data_available: fs.existsSync(path.join(DATA_DIR, 'measures.json')),
    version: '1.0.2'
  });
});

app.get('/api/data', (_req, res) => {
  try {
    res.json({
      metadata: readJson('metadata.json', { total_measures: 0, last_updated: '-' }),
      measures: readJson('measures.json', []),
      sqlQueries: readJson('sql-queries.json', { queries: [] }),
      daxSqlLinks: readJson('dax-sql-links.json', { links: [] }),
      daxSqlHighlights: readJson('dax-sql-highlights.json', { highlights: [] })
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar dados do servidor.' });
  }
});

function isDirectExecution() {
  const entryPoint = process.argv[1];
  if (!entryPoint) return false;
  return import.meta.url === pathToFileURL(entryPoint).href;
}

const PORT = process.env.PORT || 3001;

if (isDirectExecution()) {
  app.listen(PORT, () => console.log(`[DAX] Backend rodando na porta ${PORT}`));
}

export default app;
