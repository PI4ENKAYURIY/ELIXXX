import Database from 'better-sqlite3';
import { DB_FILE } from '../paths';
import { DEFAULT_ROSTER } from '../../src/config/roster';
import { DEFAULT_MAPS } from '../../src/config/maps';

export const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);

CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  nickname TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#ec4899',
  avatar TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS maps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- board = JSON з усіма обʼєктами дошки (редагований формат), preview = PNG-файл
CREATE TABLE IF NOT EXISTS tactics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  map_id TEXT NOT NULL,
  side TEXT NOT NULL DEFAULT 'T',
  category TEXT NOT NULL DEFAULT 'other',
  description TEXT NOT NULL DEFAULT '',
  board TEXT NOT NULL DEFAULT '{"version":1,"objects":[]}',
  preview TEXT,
  photos TEXT NOT NULL DEFAULT '[]',
  instructions TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- у базі лише шлях до відео; сам файл лежить у server/uploads/videos
CREATE TABLE IF NOT EXISTS lineups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  map_id TEXT NOT NULL,
  grenade TEXT NOT NULL,
  title TEXT NOT NULL,
  position TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  video TEXT NOT NULL,
  video_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trainings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 120,
  map_id TEXT,
  description TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT '',
  attendance TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schedule (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  weekday INTEGER NOT NULL,
  time TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 120
);
`);

// Початкові дані додаються лише один раз (щоб видалені гравці не повертались після перезапуску)
const seeded = db.prepare("SELECT value FROM settings WHERE key = 'seeded'").get();
if (!seeded) {
  const addPlayer = db.prepare('INSERT INTO players (name, nickname, role, color, sort_order) VALUES (?, ?, ?, ?, ?)');
  const addMap = db.prepare('INSERT OR IGNORE INTO maps (id, name, sort_order) VALUES (?, ?, ?)');
  const addSlot = db.prepare('INSERT INTO schedule (weekday, time, duration) VALUES (?, ?, ?)');
  db.transaction(() => {
    DEFAULT_ROSTER.forEach((p, i) => addPlayer.run(p.name, p.nickname, p.role, p.color, i));
    DEFAULT_MAPS.forEach((m, i) => addMap.run(m.id, m.name, i));
    [[1, '19:00'], [3, '19:00'], [5, '19:00'], [7, '17:00']].forEach(([d, t]) => addSlot.run(d, t, 120));
    db.prepare("INSERT INTO settings (key, value) VALUES ('seeded', '1')").run();
  })();
}

export const now = () => new Date().toISOString();
