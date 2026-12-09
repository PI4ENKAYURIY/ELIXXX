import { Router } from 'express';
import { db } from '../database/db';
import { IMAGE_EXT, removeUpload, uploader, uploadUrl } from '../uploads';

export const playersRouter = Router();
const avatarUpload = uploader('avatars', IMAGE_EXT, 10);
const get = (id: unknown) => db.prepare('SELECT * FROM players WHERE id = ?').get(id) as any;

playersRouter.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM players ORDER BY sort_order, id').all());
});

playersRouter.post('/', (req, res) => {
  const { name = '', nickname = '', role = '', color = '#ec4899' } = req.body;
  if (!String(nickname).trim()) return res.status(400).json({ error: 'Вкажіть ігровий нік' });
  const next = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM players').get() as any).n;
  const info = db
    .prepare('INSERT INTO players (name, nickname, role, color, sort_order) VALUES (?, ?, ?, ?, ?)')
    .run(name, nickname, role, color, next);
  res.json(get(info.lastInsertRowid));
});

playersRouter.put('/:id', (req, res) => {
  const cur = get(req.params.id);
  if (!cur) return res.status(404).json({ error: 'Гравця не знайдено' });
  const p = { ...cur, ...req.body };
  if (!String(p.nickname).trim()) return res.status(400).json({ error: 'Вкажіть ігровий нік' });
  db.prepare('UPDATE players SET name = ?, nickname = ?, role = ?, color = ? WHERE id = ?').run(p.name, p.nickname, p.role, p.color, cur.id);
  res.json(get(cur.id));
});

playersRouter.delete('/:id', (req, res) => {
  const cur = get(req.params.id);
  if (cur) removeUpload(cur.avatar);
  db.prepare('DELETE FROM players WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

playersRouter.post('/:id/avatar', avatarUpload.single('file'), (req, res) => {
  const cur = get(req.params.id);
  if (!cur || !req.file) return res.status(400).json({ error: 'Файл не отримано' });
  removeUpload(cur.avatar);
  db.prepare('UPDATE players SET avatar = ? WHERE id = ?').run(uploadUrl('avatars', req.file.filename), cur.id);
  res.json(get(cur.id));
});

playersRouter.delete('/:id/avatar', (req, res) => {
  const cur = get(req.params.id);
  if (cur) removeUpload(cur.avatar);
  db.prepare('UPDATE players SET avatar = NULL WHERE id = ?').run(req.params.id);
  res.json(get(req.params.id));
});
