import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { UPLOADS_DIR, type UPLOAD_FOLDERS } from './paths';

type Folder = (typeof UPLOAD_FOLDERS)[number];

export const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
export const VIDEO_EXT = ['.mp4', '.webm'];

const rand = () => Math.random().toString(36).slice(2, 8);

/** Створює multer-завантажувач у server/uploads/<folder>. Файли отримують безпечні випадкові імена. */
export function uploader(folder: Folder, allowedExt: string[], maxMB: number) {
  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, path.join(UPLOADS_DIR, folder)),
      filename: (_req, file, cb) => cb(null, `${Date.now()}-${rand()}${path.extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ok = allowedExt.includes(path.extname(file.originalname).toLowerCase());
      if (ok) cb(null, true);
      else cb(new Error(`Непідтримуваний формат. Дозволено: ${allowedExt.join(', ')}`));
    },
  });
}

export const uploadUrl = (folder: Folder, filename: string) => `/uploads/${folder}/${filename}`;

/** Multer читає імена файлів як latin1 — повертаємо правильну UTF-8 назву (кирилиця). */
export const fixFileName = (name: string) => Buffer.from(name, 'latin1').toString('utf8');

function resolveUpload(url?: string | null) {
  if (!url || !url.startsWith('/uploads/')) return null;
  const file = path.normalize(path.join(UPLOADS_DIR, url.slice('/uploads/'.length)));
  return file.startsWith(UPLOADS_DIR) ? file : null; // захист від виходу за межі папки
}

export function removeUpload(url?: string | null) {
  const file = resolveUpload(url);
  if (file) fs.rm(file, { force: true }, () => {});
}

export function copyUpload(url: string): string | null {
  const src = resolveUpload(url);
  if (!src || !fs.existsSync(src)) return null;
  const folder = path.basename(path.dirname(src));
  const name = `${Date.now()}-${rand()}${path.extname(src)}`;
  fs.copyFileSync(src, path.join(path.dirname(src), name));
  return `/uploads/${folder}/${name}`;
}

/** Зберігає PNG, надісланий з клієнта як data URL (превʼю тактики). */
export function savePngDataUrl(dataUrl: unknown, folder: Folder): string | null {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) return null;
  const name = `${Date.now()}-${rand()}.png`;
  fs.writeFileSync(path.join(UPLOADS_DIR, folder, name), Buffer.from(dataUrl.split(',')[1], 'base64'));
  return uploadUrl(folder, name);
}
