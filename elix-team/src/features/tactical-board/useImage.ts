import { useEffect, useState } from 'react';

/** Завантажує зображення для Konva (same-origin, тож експорт у PNG працює без CORS-проблем). */
export function useImage(src: string | null) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    setImg(null);
    if (!src) return;
    const el = new window.Image();
    el.onload = () => setImg(el);
    el.src = src;
  }, [src]);
  return img;
}
