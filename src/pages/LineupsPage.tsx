import { Plus } from 'lucide-react';
import { useState } from 'react';
import { GRENADES, grenadeInfo } from '../config/categories';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { EmptyState, MapSelect, PageHeader, Spinner } from '../components/ui';
import { api, useApi } from '../lib/api';
import { useAppData } from '../lib/AppData';
import { LineupCard } from '../features/lineups/LineupCard';
import { LineupFormModal } from '../features/lineups/LineupFormModal';
import { LineupViewer } from '../features/lineups/LineupViewer';
import type { Lineup } from '../types';

export default function LineupsPage() {
  const { maps, mapName } = useAppData();
  const toast = useToast();
  const [map, setMap] = useState('');
  const [grenade, setGrenade] = useState('');
  const [viewing, setViewing] = useState<Lineup | null>(null);
  const [form, setForm] = useState<Lineup | 'new' | null>(null);

  const params = new URLSearchParams();
  if (map) params.set('map', map);
  if (grenade) params.set('grenade', grenade);
  const { data, loading, reload } = useApi<Lineup[]>(`/api/lineups?${params}`);

  // Групуємо: Карта → Тип гранати (як у структурі бази: Mirage → Smoke → Window Smoke)
  const mapOrder = new Map(maps.map((m, i) => [m.id, i]));
  const grenadeOrder = new Map(GRENADES.map((g, i) => [g.id, i]));
  const groups = new Map<string, Lineup[]>();
  [...(data ?? [])]
    .sort((a, b) => (mapOrder.get(a.map_id) ?? 99) - (mapOrder.get(b.map_id) ?? 99) || (grenadeOrder.get(a.grenade as any) ?? 9) - (grenadeOrder.get(b.grenade as any) ?? 9) || a.title.localeCompare(b.title, 'uk'))
    .forEach((l) => groups.set(`${l.map_id}|${l.grenade}`, [...(groups.get(`${l.map_id}|${l.grenade}`) ?? []), l]));

  const remove = async (l: Lineup) => {
    if (!confirm(`Видалити розкидку «${l.title}» разом з відеофайлом?`)) return;
    try { await api.del(`/api/lineups/${l.id}`); setViewing(null); reload(); toast('Розкидку видалено'); } catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <Page>
      <PageHeader title="Lineups" subtitle="Наші власні відео з розкидками"
        actions={<button className="btn btn-primary" onClick={() => setForm('new')}><Plus size={16} /> Додати розкидку</button>} />

      <div className="card mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="w-44"><MapSelect maps={maps} value={map} onChange={setMap} allLabel="Усі карти" /></div>
        <div className="flex flex-wrap gap-1.5">
          <button className={`tab ${!grenade ? 'tab-active' : ''}`} onClick={() => setGrenade('')}>Усі гранати</button>
          {GRENADES.map((g) => <button key={g.id} className={`tab ${grenade === g.id ? 'tab-active' : ''}`} onClick={() => setGrenade(g.id)}>{g.label}</button>)}
        </div>
      </div>

      {loading && !data ? <Spinner /> : groups.size === 0 ? (
        <EmptyState title={map || grenade ? 'За цими фільтрами розкидок немає' : 'Розкидок ще немає'}
          text="Завантажте власне відео (MP4 або WebM) — воно збережеться на сервері команди."
          action={<button className="btn btn-primary" onClick={() => setForm('new')}>Додати першу розкидку</button>} />
      ) : (
        <div className="flex flex-col gap-8">
          {[...groups.entries()].map(([key, list]) => {
            const [m, g] = key.split('|');
            return (
              <section key={key}>
                <h2 className="mb-3 text-sm font-semibold text-zinc-300">{mapName(m)} → {grenadeInfo(g).label} <span className="ml-1 font-normal text-zinc-600">{list.length}</span></h2>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">{list.map((l) => <LineupCard key={l.id} l={l} onOpen={() => setViewing(l)} />)}</div>
              </section>
            );
          })}
        </div>
      )}

      {viewing && <LineupViewer l={viewing} onClose={() => setViewing(null)} onDelete={() => remove(viewing)} onEdit={() => { setForm(viewing); setViewing(null); }} />}
      {form && <LineupFormModal lineup={form === 'new' ? undefined : form} defaults={{ map_id: map || undefined, grenade: grenade || undefined }} onClose={() => setForm(null)} onDone={() => { setForm(null); reload(); }} />}
    </Page>
  );
}
