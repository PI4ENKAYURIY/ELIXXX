import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { Avatar, EmptyState, FilePicker, PageHeader } from '../components/ui';
import { api, fileForm, upload } from '../lib/api';
import { useAppData } from '../lib/AppData';
import { PlayerModal } from '../features/roster/PlayerModal';
import type { Player } from '../types';

export default function RosterPage() {
  const { players, reloadPlayers } = useAppData();
  const toast = useToast();
  const [editing, setEditing] = useState<Player | 'new' | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    try { await fn(); reloadPlayers(); } catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <Page>
      <PageHeader title="Roster" subtitle="Склад команди. Зміни одразу з’являються на Tactical Board та в тренуваннях."
        actions={<button className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Додати гравця</button>} />

      {players.length === 0 ? (
        <EmptyState title="У команді поки нікого немає" text="Додайте гравців, щоб вони з’явились на тактичній дошці." />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {players.map((p) => (
            <div key={p.id} className="card group relative overflow-hidden p-5 transition-colors hover:border-zinc-600">
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: p.color }} />
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <Avatar player={p} size={96} />
                  <FilePicker className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-panel2 text-zinc-300 hover:text-white" accept="image/*"
                    label={<ImagePlus size={15} />} onFiles={([f]) => run(() => upload('POST', `/api/players/${p.id}/avatar`, fileForm(f)))} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zinc-50">{p.nickname}</h3>
                <p className="text-sm text-zinc-500">{p.name || '—'}</p>
                <span className="chip chip-active mt-3">{p.role || 'Без ролі'}</span>
              </div>
              <div className="mt-5 flex justify-center gap-1.5 border-t border-line pt-4">
                <button className="btn btn-sm" onClick={() => setEditing(p)}><Pencil size={13} /> Редагувати</button>
                {p.avatar && <button className="btn btn-sm btn-icon" title="Прибрати аватарку" onClick={() => run(() => api.del(`/api/players/${p.id}/avatar`))}><X size={14} /></button>}
                <button className="btn btn-sm btn-danger btn-icon" title="Видалити гравця" onClick={() => confirm(`Видалити ${p.nickname} зі складу?`) && run(() => api.del(`/api/players/${p.id}`))}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <PlayerModal player={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)}
          onSave={async (d) => { try { editing === 'new' ? await api.post('/api/players', d) : await api.put(`/api/players/${editing.id}`, d); reloadPlayers(); } catch (e: any) { toast(e.message, 'error'); throw e; } }} />
      )}
    </Page>
  );
}
