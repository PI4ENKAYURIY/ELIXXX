import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { db } from '../database/db';
import { BACKUPS_DIR } from '../paths';

export const dataRouter = Router();

const stamp = () => new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);

/** Створює копію бази (безпечно навіть під час роботи, через SQLite backup API). */
export async function createBackup(prefix = 'backup') {
  const name = `${prefix}-${stamp()}.db`;
  await db.backup(path.join(BACKUPS_DIR, name));
  return name;
}

/** Автоматичний бекап раз на день при старті; зберігається останні 14. */
export async function autoBackup() {
  const today = new Date().toISOString().slice(0, 10);
  const files = fs.readdirSync(BACKUPS_DIR).filter((f) => f.startsWith('auto-'));
  if (!files.some((f) => f.startsWith(`auto-${today}`))) await createBackup('auto');
  fs.readdirSync(BACKUPS_DIR).filter((f) => f.startsWith('auto-')).sort().slice(0, -14).forEach((f) => fs.rmSync(path.join(BACKUPS_DIR, f)));
}

const safeName = (n: string) => (/^[\w.-]+\.db$/.test(n) ? n : null);

dataRouter.get('/backups', (_req, res) => {
  const list = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.db'))
    .map((name) => {
      const st = fs.statSync(path.join(BACKUPS_DIR, name));
      return { name, size: st.size, created: st.mtime.toISOString() };
    })
    .sort((a, b) => b.created.localeCompare(a.created));
  res.json(list);
});

dataRouter.post('/backups', async (_req, res) => {
  res.json({ name: await createBackup() });
});

dataRouter.get('/backups/:name', (req, res) => {
  const name = safeName(req.params.name);
  if (!name || !fs.existsSync(path.join(BACKUPS_DIR, name))) return res.status(404).json({ error: 'Файл не знайдено' });
  res.download(path.join(BACKUPS_DIR, name));
});

dataRouter.delete('/backups/:name', (req, res) => {
  const name = safeName(req.params.name);
  if (name) fs.rmSync(path.join(BACKUPS_DIR, name), { force: true });
  res.json({ ok: true });
});

// Експорт усіх основних даних одним JSON (дошки тактик у редагованому форматі)
dataRouter.get('/export', (_req, res) => {
  const all = (table: string) => db.prepare(`SELECT * FROM ${table}`).all();
  const json = (v: string) => JSON.parse(v || 'null');
  res.setHeader('Content-Disposition', `attachment; filename="elix-team-export-${stamp()}.json"`);
  res.json({
    exportedAt: new Date().toISOString(),
    players: all('players'),
    maps: all('maps'),
    tactics: (all('tactics') as any[]).map((t) => ({ ...t, board: json(t.board), photos: json(t.photos), instructions: json(t.instructions) })),
    lineups: all('lineups'),
    trainings: (all('trainings') as any[]).map((t) => ({ ...t, attendance: json(t.attendance) })),
    schedule: all('schedule'),
  });
});

dataRouter.get('/stats', (_req, res) => {
  const n = (t: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as any).n;
  res.json({ tactics: n('tactics'), lineups: n('lineups'), trainings: n('trainings') });
});
