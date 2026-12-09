import { useCallback, useEffect, useState } from 'react';

export class ApiError extends Error {}

async function parse(res: Response) {
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* не JSON */ }
  if (!res.ok) throw new ApiError(data?.error || `Помилка сервера (${res.status})`);
  return data;
}

const send = <T,>(method: string, url: string, body?: unknown): Promise<T> =>
  fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).then(parse);

export const api = {
  get: <T,>(url: string) => send<T>('GET', url),
  post: <T,>(url: string, body?: unknown) => send<T>('POST', url, body ?? {}),
  put: <T,>(url: string, body?: unknown) => send<T>('PUT', url, body ?? {}),
  del: <T,>(url: string) => send<T>('DELETE', url),
};

/** Завантаження файлів (FormData) із відображенням прогресу 0..1 */
export function upload<T>(method: 'POST' | 'PUT', url: string, form: FormData, onProgress?: (p: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => {
      let data: any = null;
      try { data = JSON.parse(xhr.responseText); } catch { /* не JSON */ }
      xhr.status >= 200 && xhr.status < 300 ? resolve(data) : reject(new ApiError(data?.error || `Помилка завантаження (${xhr.status})`));
    };
    xhr.onerror = () => reject(new ApiError('Немає звʼязку з сервером'));
    xhr.send(form);
  });
}

export const fileForm = (file: File, field = 'file') => {
  const f = new FormData();
  f.append(field, file);
  return f;
};

/** Завантажує дані за URL і дає reload(). Передайте null, щоб не робити запит. */
export function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!url) return;
    setLoading(true);
    api.get<T>(url)
      .then((d) => { setData(d); setError(null); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [url]);

  useEffect(load, [load]);
  return { data, loading, error, reload: load, setData };
}
