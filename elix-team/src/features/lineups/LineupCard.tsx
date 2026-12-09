import { Play } from 'lucide-react';
import { grenadeInfo } from '../../config/categories';
import { EMOJI_FONT } from '../tactical-board/constants';
import type { Lineup } from '../../types';

export function LineupCard({ l, onOpen }: { l: Lineup; onOpen: () => void }) {
  const g = grenadeInfo(l.grenade);
  return (
    <button onClick={onOpen} className="card group overflow-hidden text-left transition-colors hover:border-brand/50">
      <div className="relative aspect-video bg-black">
        {/* #t=0.5 — показуємо кадр відео як мініатюру, без завантаження всього файлу */}
        <video src={`${l.video}#t=0.5`} preload="metadata" muted className="h-full w-full object-cover" />
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-80 transition-opacity group-hover:opacity-100">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/90 text-white"><Play size={20} fill="currentColor" /></span>
        </div>
        <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-bg/90 text-sm" style={{ borderColor: g.color, fontFamily: EMOJI_FONT }}>{g.emoji}</span>
      </div>
      <div className="p-3.5">
        <h3 className="truncate font-medium text-zinc-100 group-hover:text-brand-soft">{l.title}</h3>
        <p className="mt-1 truncate text-xs text-zinc-500">{l.position ? `З позиції: ${l.position}` : g.label}</p>
      </div>
    </button>
  );
}
