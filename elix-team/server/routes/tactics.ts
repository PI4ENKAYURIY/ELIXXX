import { Router } from 'express';
import { db, now } from '../database/db';
import { copyUpload, IMAGE_EXT, removeUpload, savePngDataUrl, uploader, uploadUrl } from '../uploads';

export const tacticsRouter = Router();
const photoUpload = uploader('photos', IMAGE_EXT, 20);

const LIST_COLS = 'id, title, map_id, side, category, description, preview, photos, created_at, updated_at';
const parse = (r: any) => ({
  ...r,
  photos: JSON.parse(r.photos || '[]'),
  ...(r.board !== undefined && { board: JSON.parse(r.board) }),
  ...(r.instructions !== undefined && { instructions: JSON.parse(r.instructions || '{}') }),
});
const getFull = (id: unknown) => {
  const r = db.prepare('SELECT * FROM tactics WHERE id = ?').get(id);
  return r ? parse(r) : null;
};

tacticsRouter.get('/', (req, res) => {
  const { map, side, category, q, limit } = req.query as Record<string, string | undefined>;
  const where: string[] = [];
  const args: string[] = [];
  if (map) (where.push('map_id = ?'), args.push(map));
  if (side) (where.push('side = ?'), args.push(side));
  if (category) (where.push('category = ?'), args.push(category));
  let rows = db
    .prepare(`SELECT ${LIST_COLS} FROM tactics ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY updated_at DESC`)
    .all(...args) as any[];
  // Пошук робимо в JS: LOWER() у SQLite не розуміє кирилицю
  if (q?.trim()) rows = rows.filter((r) => r.title.toLowerCase().includes(q.trim().toLowerCase()));
  if (limit) rows = rows.slice(0, Number(limit));
  res.json(rows.map(parse));
});

tacticsRouter.get('/:id', (req, res) => {
  const t = getFull(req.params.id);
  t ? res.json(t) : res.status(404).json({ error: 'Тактику не знайдено' });
});

tacticsRouter.post('/', (req, res) => {
  const { title, map_id, side = 'T', category = 'other', description = '', board, preview } = req.body;
  if (!String(title ?? '').trim()) return res.status(400).json({ error: 'Вкажіть назву тактики' });
  if (!map_id) return res.status(400).json({ error: 'Оберіть карту' });
  const ts = now();
  const info = db
    .prepare('INSERT INTO tactics (title, map_id, side, category, description, board, preview, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(title.trim(), map_id, side, category, description, JSON.stringify(board ?? { version: 1, objects: [] }), savePngDataUrl(preview, 'tactics'), ts, ts);
  res.json(getFull(info.lastInsertRowid));
});

// Часткове оновлення: можна надсилати лише потрібні поля (мета, дошка, інструкції ...)
tacticsRouter.put('/:id', (req, res) => {
  const cur = db.prepare('SELECT * FROM tactics WHERE id = ?').get(req.params.id) as any;
  if (!cur) return res.status(404).json({ error: 'Тактику не знайдено' });
  const b = req.body;
  if (b.title !== undefined && !String(b.title).trim()) return res.status(400).json({ error: 'Вкажіть назву тактики' });
  let preview = cur.preview;
  const newPreview = savePngDataUrl(b.preview, 'tactics');
  if (newPreview) (removeUpload(cur.preview), (preview = newPreview));
  db.prepare('UPDATE tactics SET title=?, map_id=?, side=?, category=?, description=?, board=?, instructions=?, preview=?, updated_at=? WHERE id=?').run(
    b.title?.trim() ?? cur.title,
    b.map_id ?? cur.map_id,
    b.side ?? cur.side,
    b.category ?? cur.category,
    b.description ?? cur.description,
    b.board ? JSON.stringify(b.board) : cur.board,
    b.instructions ? JSON.stringify(b.instructions) : cur.instructions,
    preview,
    now(),
    cur.id,
  );
  res.json(getFull(cur.id));
});

tacticsRouter.post('/:id/copy', (req, res) => {
  const cur = db.prepare('SELECT * FROM tactics WHERE id = ?').get(req.params.id) as any;
  if (!cur) return res.status(404).json({ error: 'Тактику не знайдено' });
  const photos = (JSON.parse(cur.photos) as string[]).map((p) => copyUpload(p)).filter(Boolean);
  const ts = now();
  const info = db
    .prepare('INSERT INTO tactics (title, map_id, side, category, description, board, preview, photos, instructions, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(`${cur.title} (копія)`, cur.map_id, cur.side, cur.category, cur.description, cur.board, cur.preview ? copyUpload(cur.preview) : null, JSON.stringify(photos), cur.instructions, ts, ts);
  res.json(getFull(info.lastInsertRowid));
});

tacticsRouter.delete('/:id', (req, res) => {
  const cur = db.prepare('SELECT * FROM tactics WHERE id = ?').get(req.params.id) as any;
  if (cur) {
    removeUpload(cur.preview);
    (JSON.parse(cur.photos) as string[]).forEach(removeUpload);
    db.prepare('DELETE FROM tactics WHERE id = ?').run(cur.id);
  }
  res.json({ ok: true });
});

tacticsRouter.post('/:id/photos', photoUpload.array('files', 12), (req, res) => {
  const cur = db.prepare('SELECT * FROM tactics WHERE id = ?').get(req.params.id) as any;
  if (!cur) return res.status(404).json({ error: 'Тактику не знайдено' });
  const added = ((req.files as Express.Multer.File[]) ?? []).map((f) => uploadUrl('photos', f.filename));
  db.prepare('UPDATE tactics SET photos = ? WHERE id = ?').run(JSON.stringify([...JSON.parse(cur.photos), ...added]), cur.id);
  res.json(getFull(cur.id));
});

tacticsRouter.delete('/:id/photos', (req, res) => {
  const cur = db.prepare('SELECT * FROM tactics WHERE id = ?').get(req.params.id) as any;
  if (!cur) return res.status(404).json({ error: 'Тактику не знайдено' });
  const file = String(req.query.file ?? '');
  removeUpload(file);
  db.prepare('UPDATE tactics SET photos = ? WHERE id = ?').run(JSON.stringify((JSON.parse(cur.photos) as string[]).filter((p) => p !== file)), cur.id);
  res.json(getFull(cur.id));
});
