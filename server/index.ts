import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import './database/db';
import { DIST_DIR, PUBLIC_MAPS_DIR, UPLOADS_DIR } from './paths';
import { autoBackup, dataRouter } from './routes/data';
import { lineupsRouter } from './routes/lineups';
import { mapsRouter } from './routes/maps';
import { playersRouter } from './routes/players';
import { tacticsRouter } from './routes/tactics';
import { trainingRouter } from './routes/training';

const PORT = Number(process.env.PORT) || 3001;
const PROD = process.argv.includes('--prod');

const app = express();
app.use(express.json({ limit: '30mb' })); // превʼю тактик приходять як PNG data URL

// Файли: express.static підтримує Range-запити (перемотування відео)
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/maps', express.static(PUBLIC_MAPS_DIR));

app.use('/api/players', playersRouter);
app.use('/api/maps', mapsRouter);
app.use('/api/tactics', tacticsRouter);
app.use('/api/lineups', lineupsRouter);
app.use('/api', trainingRouter);
app.use('/api', dataRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Не знайдено' }));

// Production: Express віддає зібраний фронтенд (npm start)
if (PROD && fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.use((_req, res) => res.sendFile(path.join(DIST_DIR, 'index.html')));
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Помилка сервера' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  ELIX TEAM API: http://localhost:${PORT}`);
  if (PROD) {
    for (const list of Object.values(os.networkInterfaces()))
      for (const i of list ?? []) if (i.family === 'IPv4' && !i.internal) console.log(`  У локальній мережі: http://${i.address}:${PORT}`);
  }
  autoBackup().catch((e) => console.error('Автобекап не вдався:', e));
});
