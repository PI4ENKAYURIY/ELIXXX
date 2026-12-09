import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { db } from '../database/db';
import { PUBLIC_MAPS_DIR } from '../paths';
import { IMAGE_EXT, removeUpload, uploader, uploadUrl } from '../uploads';

export const mapsRouter = Router();
const imageUpload = uploader('maps', IMAGE_EXT, 25);

/** Зображення: або завантажене через інтерфейс, або файл public/maps/<id>.(png|jpg|jpeg|webp). */
function withImage(row: any) {
  if (row.image) return row;
  for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
    if (fs.existsSync(path.join(PUBLIC_MAPS_DIR, `${row.id}.${ext}`))) return { ...row, image: `/maps/${row.id}.${ext}` };
  }
  return row;
}
const get = (id: unknown) => db.prepare('SELECT * FROM maps WHERE id = ?').get(id) as any;

mapsRouter.get('/', (_req, res) => {
  res.json((db.prepare('SELECT * FROM maps ORDER BY sort_order, name').all() as any[]).map(withImage));
});

mapsRouter.post('/', (req, res) => {
  const name = String(req.body.name ?? '').trim();
  if (!name) return res.status(400).json({ error: 'Вкажіть назву карти' });
  // id = транслітеровано-безпечний slug (латиниця/цифри); для кирилиці — часова мітка
  let id = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (!id) id = `map${Date.now()}`;
  if (get(id)) id = `${id}${Date.now() % 10000}`;
  const next = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM maps').get() as any).n;
  db.prepare('INSERT INTO maps (id, name, sort_order) VALUES (?, ?, ?)').run(id, name, next);
  res.json(withImage(get(id)));
});

mapsRouter.put('/:id', (req, res) => {
  const name = String(req.body.name ?? '').trim();
  if (!get(req.params.id)) return res.status(404).json({ error: 'Карту не знайдено' });
  if (!name) return res.status(400).json({ error: 'Вкажіть назву карти' });
  db.prepare('UPDATE maps SET name = ? WHERE id = ?').run(name, req.params.id);
  res.json(withImage(get(req.params.id)));
});

mapsRouter.delete('/:id', (req, res) => {
  const used =
    (db.prepare('SELECT COUNT(*) AS n FROM tactics WHERE map_id = ?').get(req.params.id) as any).n +
    (db.prepare('SELECT COUNT(*) AS n FROM lineups WHERE map_id = ?').get(req.params.id) as any).n;
  if (used) return res.status(400).json({ error: `Карту не можна видалити: з нею повʼязано ${used} записів (тактики / розкидки)` });
  removeUpload(get(req.params.id)?.image);
  db.prepare('DELETE FROM maps WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

mapsRouter.post('/:id/image', imageUpload.single('file'), (req, res) => {
  const cur = get(req.params.id);
  if (!cur || !req.file) return res.status(400).json({ error: 'Файл не отримано' });
  removeUpload(cur.image);
  db.prepare('UPDATE maps SET image = ? WHERE id = ?').run(uploadUrl('maps', req.file.filename), cur.id);
  res.json(withImage(get(cur.id)));
});

mapsRouter.delete('/:id/image', (req, res) => {
  removeUpload(get(req.params.id)?.image);
  db.prepare('UPDATE maps SET image = NULL WHERE id = ?').run(req.params.id);
  res.json(withImage(get(req.params.id)));
});
