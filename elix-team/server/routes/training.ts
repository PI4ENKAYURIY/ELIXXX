import { Router } from 'express';
import { db, now } from '../database/db';

export const trainingRouter = Router();

const parse = (r: any) => ({ ...r, attendance: JSON.parse(r.attendance || '{}') });
const get = (id: unknown) => {
  const r = db.prepare('SELECT * FROM trainings WHERE id = ?').get(id);
  return r ? parse(r) : null;
};
const pad = (n: number) => String(n).padStart(2, '0');
const dateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// ---------- Тренування ----------
// GET /api/trainings?upcoming=1&limit=5  -> лише майбутні (за місцевим часом сервера)
trainingRouter.get('/trainings', (req, res) => {
  const { upcoming, limit } = req.query as Record<string, string | undefined>;
  const n = new Date();
  const stamp = `${dateStr(n)} ${pad(n.getHours())}:${pad(n.getMinutes())}`;
  const rows = db
    .prepare(`SELECT * FROM trainings ${upcoming ? "WHERE date || ' ' || time >= ?" : ''} ORDER BY date, time ${limit ? 'LIMIT ' + Number(limit) : ''}`)
    .all(...(upcoming ? [stamp] : []));
  res.json(rows.map(parse));
});

trainingRouter.post('/trainings', (req, res) => {
  const { title, date, time, duration = 120, map_id = null, description = '', plan = '', attendance = {} } = req.body;
  if (!date || !time) return res.status(400).json({ error: 'Вкажіть дату та час' });
  const info = db
    .prepare('INSERT INTO trainings (title, date, time, duration, map_id, description, plan, attendance, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(String(title || 'Тренування'), date, time, duration, map_id || null, description, plan, JSON.stringify(attendance), now());
  res.json(get(info.lastInsertRowid));
});

trainingRouter.put('/trainings/:id', (req, res) => {
  const cur = get(req.params.id);
  if (!cur) return res.status(404).json({ error: 'Тренування не знайдено' });
  const b = { ...cur, ...req.body };
  db.prepare('UPDATE trainings SET title=?, date=?, time=?, duration=?, map_id=?, description=?, plan=?, attendance=? WHERE id=?').run(
    b.title || 'Тренування', b.date, b.time, b.duration, b.map_id || null, b.description, b.plan, JSON.stringify(b.attendance), cur.id,
  );
  res.json(get(cur.id));
});

trainingRouter.delete('/trainings/:id', (req, res) => {
  db.prepare('DELETE FROM trainings WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ---------- Регулярний графік ----------
trainingRouter.get('/schedule', (_req, res) => {
  res.json(db.prepare('SELECT * FROM schedule ORDER BY weekday, time').all());
});

// Замінює весь графік одним запитом
trainingRouter.put('/schedule', (req, res) => {
  const slots = (Array.isArray(req.body) ? req.body : []) as { weekday: number; time: string; duration: number }[];
  db.transaction(() => {
    db.prepare('DELETE FROM schedule').run();
    const add = db.prepare('INSERT INTO schedule (weekday, time, duration) VALUES (?, ?, ?)');
    slots.forEach((s) => add.run(s.weekday, s.time, s.duration || 120));
  })();
  res.json(db.prepare('SELECT * FROM schedule ORDER BY weekday, time').all());
});

// Створює тренування за графіком на N тижнів уперед (дублікати дата+час пропускаються)
trainingRouter.post('/schedule/generate', (req, res) => {
  const weeks = Math.min(Math.max(Number(req.body.weeks) || 4, 1), 26);
  const slots = db.prepare('SELECT * FROM schedule').all() as any[];
  const exists = db.prepare('SELECT 1 FROM trainings WHERE date = ? AND time = ?');
  const add = db.prepare("INSERT INTO trainings (title, date, time, duration, attendance, created_at) VALUES ('Тренування', ?, ?, ?, '{}', ?)");
  let created = 0;
  db.transaction(() => {
    const start = new Date();
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = d.getDay() === 0 ? 7 : d.getDay();
      for (const s of slots.filter((s) => s.weekday === iso)) {
        if (!exists.get(dateStr(d), s.time)) (add.run(dateStr(d), s.time, s.duration, now()), created++);
      }
    }
  })();
  res.json({ created });
});
