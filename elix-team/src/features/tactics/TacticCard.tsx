import { Link } from 'react-router-dom';
import { categoryLabel } from '../../config/categories';
import { SideBadge } from '../../components/ui';
import { useAppData } from '../../lib/AppData';
import type { TacticListItem } from '../../types';

export function TacticCard({ t }: { t: TacticListItem }) {
  const { mapName } = useAppData();
  return (
    <Link to={`/tactics/${t.id}`} className="card group overflow-hidden transition-colors hover:border-brand/50">
      <div className="relative aspect-square bg-bg">
        {t.preview ? <img src={t.preview} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-zinc-600">Без превʼю</div>}
        <div className="absolute left-2 top-2 flex gap-1.5"><SideBadge side={t.side} /></div>
      </div>
      <div className="p-3.5">
        <h3 className="truncate font-medium text-zinc-100 group-hover:text-brand-soft">{t.title}</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="chip">{mapName(t.map_id)}</span>
          <span className="chip">{categoryLabel(t.category)}</span>
        </div>
      </div>
    </Link>
  );
}
