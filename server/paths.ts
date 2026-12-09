import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(here, '..');
export const DB_FILE = path.join(ROOT_DIR, 'server', 'database', 'elix.db');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'server', 'uploads');
export const BACKUPS_DIR = path.join(ROOT_DIR, 'server', 'backups');
export const PUBLIC_MAPS_DIR = path.join(ROOT_DIR, 'public', 'maps');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Підпапки для файлів (відео та зображення зберігаються на диску, а не в SQLite)
export const UPLOAD_FOLDERS = ['avatars', 'maps', 'videos', 'tactics', 'photos'] as const;
for (const dir of [BACKUPS_DIR, PUBLIC_MAPS_DIR, ...UPLOAD_FOLDERS.map((f) => path.join(UPLOADS_DIR, f))]) {
  fs.mkdirSync(dir, { recursive: true });
}
