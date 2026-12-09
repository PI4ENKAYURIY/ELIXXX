import { ArrowRight, Crosshair } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Page } from '../components/Layout';
import { Avatar, Spinner } from '../components/ui';
import { useApi } from '../lib/api';
import { useAppData } from '../lib/AppData';
import { TacticCard } from '../features/tactics/TacticCard';
import { LineupCard } from '../features/lineups/LineupCard';
import { UpcomingList } from '../features/training/UpcomingList';
import type { Lineup, Stats, TacticListItem, Training } from '../types';

const SectionTitle = ({ title, to }: { title: string; to: string }) => (
  <div className="mb-3 flex items-center justify-between">
    <h2 className="text-sm font-semibold text-zinc-300">{title}</h2>
    <Link to={to} className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-brand-soft">Усі <ArrowRight size={12} /></Link>
  </div>
);

export default function DashboardPage() {
  const { players, ready } = useAppData();
  const stats = useApi<Stats>('/api/stats');
  const next = useApi<Training[]>('/api/trainings?upcoming=1&limit=3');
  const tactics = useApi<TacticListItem[]>('/api/tactics?limit=4');
  const lineups = useApi<Lineup[]>('/api/lineups?limit=4');
  const navigate = useNavigate();

  if (!ready) return <Page><Spinner /></Page>;

  return (
    <Page>
      {/* Шапка: назва, склад, швидкий перехід */}
      <div className="card relative mb-6 overflow-hidden p-7">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">ELIX TEAM</h1>
            <p className="mt-1 text-sm text-zinc-500">Тактики: {stats.data?.tactics ?? '–'} · Розкидки: {stats.data?.lineups ?? '–'} · Тренування: {stats.data?.trainings ?? '–'}</p>
            <div className="mt-5 flex flex-wrap gap-4">
              {players.map((p) => (
                <Link to="/roster" key={p.id} className="flex items-center gap-2.5" title={p.name}>
                  <Avatar player={p} size={36} />
                  <div className="leading-tight"><div className="text-sm font-medium text-zinc-100">{p.nickname}</div><div className="text-xs text-zinc-500">{p.role}</div></div>
                </Link>
              ))}
            </div>
          </div>
          <Link to="/board" className="btn btn-primary !px-5 !py-3 text-base"><Crosshair size={18} /> Tactical Board</Link>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <section className="card h-fit p-4">
          <SectionTitle title="Найближче тренування" to="/training" />
          <UpcomingList items={next.data ?? []} emptyText="Тренувань не заплановано. Створіть їх на сторінці Training." />
        </section>
        <section>
          <SectionTitle title="Останні тактики" to="/tactics" />
          {tactics.data?.length ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{tactics.data.map((t) => <TacticCard key={t.id} t={t} />)}</div>
          ) : <p className="card p-5 text-sm text-zinc-600">Збережених тактик ще немає.</p>}
        </section>
      </div>

      <section className="mt-6">
        <SectionTitle title="Останні розкидки" to="/lineups" />
        {lineups.data?.length ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{lineups.data.map((l) => <LineupCard key={l.id} l={l} onOpen={() => navigate('/lineups')} />)}</div>
        ) : <p className="card p-5 text-sm text-zinc-600">Розкидок ще немає.</p>}
      </section>
    </Page>
  );
}
