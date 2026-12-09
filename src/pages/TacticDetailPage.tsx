import { ArrowLeft, Copy, ImagePlus, Pencil, PenLine, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { categoryLabel } from '../config/categories';
import { Page } from '../components/Layout';
import { ImageViewer } from '../components/Modal';
import { useToast } from '../components/Toast';
import { Avatar, FilePicker, SideBadge, Spinner } from '../components/ui';
import { api, upload, useApi } from '../lib/api';
import { formatStamp } from '../lib/date';
import { useAppData } from '../lib/AppData';
import { TacticMetaModal } from '../features/tactics/TacticMetaModal';
import type { Tactic } from '../types';

export default function TacticDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { players, mapName } = useAppData();
  const { data: t, loading, error, setData } = useApi<Tactic>(`/api/tactics/${id}`);

  const [instr, setInstr] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [editMeta, setEditMeta] = useState(false);
  const [viewer, setViewer] = useState<string | null>(null);

  useEffect(() => { if (t) { setInstr(t.instructions ?? {}); setDirty(false); } }, [t?.id, t?.updated_at]);

  if (loading && !t) return <Page><Spinner /></Page>;
  if (error || !t) return <Page><p className="text-zinc-400">{error ?? 'Тактику не знайдено'}</p><Link to="/tactics" className="btn mt-4">До бібліотеки</Link></Page>;

  const run = async <T,>(fn: () => Promise<T>, okMsg?: string) => {
    try { const r = await fn(); okMsg && toast(okMsg); return r; } catch (e: any) { toast(e.message, 'error'); }
  };

  const saveInstructions = () => run(async () => { setData(await api.put<Tactic>(`/api/tactics/${t.id}`, { instructions: instr })); }, 'Інструкції збережено');
  const copy = () => run(async () => { const c = await api.post<Tactic>(`/api/tactics/${t.id}/copy`); navigate(`/tactics/${c.id}`); }, 'Копію створено');
  const remove = () => confirm(`Видалити тактику «${t.title}»?`) && run(async () => { await api.del(`/api/tactics/${t.id}`); navigate('/tactics'); }, 'Тактику видалено');
  const addPhotos = (files: File[]) => {
    const f = new FormData();
    files.forEach((x) => f.append('files', x));
    run(async () => setData(await upload<Tactic>('POST', `/api/tactics/${t.id}/photos`, f)), 'Фото додано');
  };
  const removePhoto = (p: string) => run(async () => setData(await api.del<Tactic>(`/api/tactics/${t.id}/photos?file=${encodeURIComponent(p)}`)));

  return (
    <Page>
      <Link to="/tactics" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-200"><ArrowLeft size={15} /> Усі тактики</Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{t.title}</h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="chip">{mapName(t.map_id)}</span><SideBadge side={t.side} /><span className="chip">{categoryLabel(t.category)}</span>
            <span className="text-xs text-zinc-600">оновлено {formatStamp(t.updated_at)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/board/${t.id}`} className="btn btn-primary"><PenLine size={16} /> Відкрити в дошці</Link>
          <button className="btn" onClick={() => setEditMeta(true)}><Pencil size={15} /> Інфо</button>
          <button className="btn" onClick={copy}><Copy size={15} /> Копіювати</button>
          <button className="btn btn-danger" onClick={remove}><Trash2 size={15} /> Видалити</button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,640px)_1fr]">
        <div className="flex flex-col gap-6">
          <div className="card overflow-hidden">
            {t.preview ? <img src={t.preview} className="w-full cursor-zoom-in" onClick={() => setViewer(t.preview!)} /> : <div className="p-16 text-center text-sm text-zinc-600">Превʼю відсутнє — відкрийте тактику в дошці й збережіть</div>}
          </div>
          {t.description && (
            <div className="card p-5"><h2 className="mb-2 text-sm font-semibold text-zinc-300">Опис</h2><p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">{t.description}</p></div>
          )}
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-300">Додаткові фото</h2>
              <FilePicker className="btn btn-sm" label={<><ImagePlus size={14} /> Додати</>} accept="image/*" multiple onFiles={addPhotos} />
            </div>
            {t.photos.length === 0 ? <p className="text-sm text-zinc-600">Скріншоти позицій, прицілювання, розкидки — додайте, щоб нагадати деталі.</p> : (
              <div className="grid grid-cols-3 gap-2">
                {t.photos.map((p) => (
                  <div key={p} className="group relative aspect-video overflow-hidden rounded-lg border border-line">
                    <img src={p} loading="lazy" className="h-full w-full cursor-zoom-in object-cover" onClick={() => setViewer(p)} />
                    <button className="absolute right-1 top-1 hidden rounded-md bg-black/70 p-1 text-zinc-200 hover:text-red-400 group-hover:block" title="Видалити фото" onClick={() => confirm('Видалити фото?') && removePhoto(p)}><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card h-fit p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-300">Інструкції для гравців</h2>
            <button className="btn btn-primary btn-sm" disabled={!dirty} onClick={saveInstructions}>Зберегти</button>
          </div>
          <div className="flex flex-col gap-4">
            {players.map((p) => (
              <div key={p.id}>
                <div className="mb-1.5 flex items-center gap-2"><Avatar player={p} size={22} /><span className="text-sm font-medium text-zinc-200">{p.nickname}</span><span className="text-xs text-zinc-500">{p.role}</span></div>
                <textarea className="input min-h-20" placeholder="Що робить цей гравець у розіграші…" value={instr[p.id] ?? ''}
                  onChange={(e) => { setInstr((s) => ({ ...s, [p.id]: e.target.value })); setDirty(true); }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {editMeta && (
        <TacticMetaModal heading="Інформація про тактику" submitLabel="Зберегти" initial={{ title: t.title, map_id: t.map_id, side: t.side, category: t.category, description: t.description }}
          onClose={() => setEditMeta(false)}
          onSubmit={async (m) => { await run(async () => setData(await api.put<Tactic>(`/api/tactics/${t.id}`, m)), 'Збережено'); }} />
      )}
      {viewer && <ImageViewer src={viewer} onClose={() => setViewer(null)} />}
    </Page>
  );
}
