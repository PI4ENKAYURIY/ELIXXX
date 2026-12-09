import { Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SIDES, TACTIC_CATEGORIES } from '../config/categories';
import { Page } from '../components/Layout';
import { EmptyState, MapSelect, PageHeader, Spinner } from '../components/ui';
import { useApi } from '../lib/api';
import { useAppData } from '../lib/AppData';
import { TacticCard } from '../features/tactics/TacticCard';
import type { TacticListItem } from '../types';

export default function TacticsPage() {
  const { maps } = useAppData();
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [map, setMap] = useState('');
  const [side, setSide] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => { const t = setTimeout(() => setDebouncedQ(q), 200); return () => clearTimeout(t); }, [q]);

  const params = new URLSearchParams();
  if (debouncedQ.trim()) params.set('q', debouncedQ.trim());
  if (map) params.set('map', map);
  if (side) params.set('side', side);
  if (category) params.set('category', category);
  const { data, loading } = useApi<TacticListItem[]>(`/api/tactics?${params}`);
  const filtered = !!(debouncedQ || map || side || category);

  return (
    <Page>
      <PageHeader title="Tactics" subtitle="Бібліотека командних розіграшів"
        actions={<Link to="/board" className="btn btn-primary"><Plus size={16} /> Нова тактика</Link>} />

      <div className="card mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-60 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input className="input !pl-9" placeholder="Пошук за назвою…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="w-44"><MapSelect maps={maps} value={map} onChange={setMap} allLabel="Усі карти" /></div>
        <div className="flex gap-1.5">
          <button className={`tab ${!side ? 'tab-active' : ''}`} onClick={() => setSide('')}>Усі</button>
          {SIDES.map((s) => <button key={s.id} className={`tab ${side === s.id ? 'tab-active' : ''}`} onClick={() => setSide(s.id)}>{s.label}</button>)}
        </div>
        <div className="flex w-full flex-wrap gap-1.5">
          <button className={`tab ${!category ? 'tab-active' : ''}`} onClick={() => setCategory('')}>Усі категорії</button>
          {TACTIC_CATEGORIES.map((c) => <button key={c.id} className={`tab ${category === c.id ? 'tab-active' : ''}`} onClick={() => setCategory(c.id)}>{c.label}</button>)}
        </div>
      </div>

      {loading && !data ? <Spinner /> : !data?.length ? (
        <EmptyState title={filtered ? 'Нічого не знайдено' : 'Збережених тактик ще немає'}
          text={filtered ? 'Спробуйте змінити фільтри або пошуковий запит.' : 'Намалюйте розіграш на Tactical Board та збережіть його — він з’явиться тут.'}
          action={!filtered && <Link to="/board" className="btn btn-primary">Відкрити Tactical Board</Link>} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">{data.map((t) => <TacticCard key={t.id} t={t} />)}</div>
      )}
    </Page>
  );
}
