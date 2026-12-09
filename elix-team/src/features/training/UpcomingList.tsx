import { useAppData } from '../../lib/AppData';
import { formatDate, formatDuration } from '../../lib/date';
import type { Training } from '../../types';

/** Простий список майбутніх тренувань (календар-сторінка та Dashboard) */
export function UpcomingList({ items, onOpen, emptyText = 'Найближчих тренувань немає' }: { items: Training[]; onOpen?: (t: Training) => void; emptyText?: string }) {
  const { mapName } = useAppData();
  if (!items.length) return <p className="text-sm text-zinc-600">{emptyText}</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((t) => {
        const yes = Object.values(t.attendance).filter((a) => a === 'yes').length;
        return (
          <li key={t.id}>
            <button disabled={!onOpen} onClick={() => onOpen?.(t)} className="flex w-full items-center gap-3 rounded-lg border border-line bg-panel2 px-3 py-2 text-left transition-colors enabled:hover:border-violet-500/50">
              <div className="w-14 shrink-0 text-center"><div className="text-sm font-semibold text-zinc-100">{t.time}</div><div className="text-[11px] text-zinc-500">{formatDuration(t.duration)}</div></div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-zinc-200">{t.title}{t.map_id && <span className="text-zinc-500"> · {mapName(t.map_id)}</span>}</div>
                <div className="text-xs capitalize text-zinc-500">{formatDate(t.date)}</div>
              </div>
              {yes > 0 && <span className="chip border-emerald-500/30 text-emerald-300">{yes} буде</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
