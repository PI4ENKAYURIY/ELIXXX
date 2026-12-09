import { Router } from 'express';
import { db, now } from '../database/db';
import { fixFileName, removeUpload, uploader, uploadUrl, VIDEO_EXT } from '../uploads';

export const lineupsRouter = Router();
const videoUpload = uploader('videos', VIDEO_EXT, 4096); // до 4 ГБ
const get = (id: unknown) => db.prepare('SELECT * FROM lineups WHERE id = ?').get(id) as any;

lineupsRouter.get('/', (req, res) => {
  const { map, grenade, limit } = req.query as Record<string, string | undefined>;
  const where: string[] = [];
  const args: string[] = [];
  if (map) (where.push('map_id = ?'), args.push(map));
  if (grenade) (where.push('grenade = ?'), args.push(grenade));
  const rows = db.prepare(`SELECT * FROM lineups ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC ${limit ? 'LIMIT ' + Number(limit) : ''}`).all(...args);
  res.json(rows);
});

lineupsRouter.post('/', videoUpload.single('video'), (req, res) => {
  const { map_id, grenade, title, position = '', description = '' } = req.body;
  if (!req.file) return res.status(400).json({ error: 'Додайте відеофайл (MP4 або WebM)' });
  if (!map_id || !grenade || !String(title ?? '').trim()) {
    removeUpload(uploadUrl('videos', req.file.filename));
    return res.status(400).json({ error: 'Заповніть карту, тип гранати та назву' });
  }
  const info = db
    .prepare('INSERT INTO lineups (map_id, grenade, title, position, description, video, video_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(map_id, grenade, title.trim(), position, description, uploadUrl('videos', req.file.filename), fixFileName(req.file.originalname), now());
  res.json(get(info.lastInsertRowid));
});

// Відео в PUT необовʼязкове: якщо надіслано — старий файл замінюється
lineupsRouter.put('/:id', videoUpload.single('video'), (req, res) => {
  const cur = get(req.params.id);
  if (!cur) return res.status(404).json({ error: 'Розкидку не знайдено' });
  const b = { ...cur, ...req.body };
  let { video, video_name } = cur;
  if (req.file) {
    removeUpload(cur.video);
    video = uploadUrl('videos', req.file.filename);
    video_name = fixFileName(req.file.originalname);
  }
  db.prepare('UPDATE lineups SET map_id=?, grenade=?, title=?, position=?, description=?, video=?, video_name=? WHERE id=?').run(
    b.map_id, b.grenade, String(b.title).trim(), b.position, b.description, video, video_name, cur.id,
  );
  res.json(get(cur.id));
});

lineupsRouter.delete('/:id', (req, res) => {
  const cur = get(req.params.id);
  if (cur) {
    removeUpload(cur.video);
    db.prepare('DELETE FROM lineups WHERE id = ?').run(cur.id);
  }
  res.json({ ok: true });
});
