import { useCallback, useRef, useState } from 'react';

type Updater<T> = T | ((prev: T) => T);

/**
 * Стан з Undo/Redo. mergeKey дозволяє обʼєднувати швидкі послідовні зміни
 * (наприклад, рух повзунка товщини) в один крок історії.
 */
export function useHistory<T>(initial: T) {
  const [h, setH] = useState({ past: [] as T[], present: initial, future: [] as T[] });
  const lastMerge = useRef<{ key: string; t: number } | null>(null);

  const set = useCallback((next: Updater<T>, mergeKey?: string) => {
    const now = Date.now();
    const merge = !!mergeKey && lastMerge.current?.key === mergeKey && now - lastMerge.current.t < 800;
    lastMerge.current = mergeKey ? { key: mergeKey, t: now } : null;
    setH((s) => {
      const value = typeof next === 'function' ? (next as (p: T) => T)(s.present) : next;
      return merge ? { ...s, present: value } : { past: [...s.past.slice(-99), s.present], present: value, future: [] };
    });
  }, []);

  const undo = useCallback(() => setH((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] } : s)), []);
  const redo = useCallback(() => setH((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s)), []);
  const reset = useCallback((value: T) => { lastMerge.current = null; setH({ past: [], present: value, future: [] }); }, []);

  return { state: h.present, set, undo, redo, reset, canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}
