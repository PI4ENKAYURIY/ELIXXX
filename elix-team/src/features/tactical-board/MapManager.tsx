import { ImagePlus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FilePicker } from '../../components/ui';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toast';
import { api, fileForm, upload } from '../../lib/api';
import { useAppData } from '../../lib/AppData';
import type { MapInfo } from '../../types';

/** Керування картами: нова карта, перейменування, зображення, видалення */
export function MapManager({ onClose }: { onClose: () => void }) {
  const { maps, reloadMaps } = useAppData();
  const toast = useToast();
  const [name, setName] = useState('');

  const run = async (fn: () => Promise<unknown>, okMsg?: string) => {
    try { await fn(); reloadMaps(); okMsg && toast(okMsg); } catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <Modal title="Карти" onClose={onClose} width="max-w-xl">
      <p className="mb-4 text-xs text-zinc-500">
        Завантажте зображення карти (вигляд зверху / radar), найкраще квадратне, наприклад 1024×1024. Також можна покласти файли в <code className="text-zinc-300">public/maps/&lt;id&gt;.png</code>.
      </p>
      <div className="flex flex-col gap-2">
        {maps.map((m: MapInfo) => (
          <div key={m.id} className="flex items-center gap-3 rounded-lg border border-line bg-panel2 p-2">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-bg text-[10px] text-zinc-600">
              {m.image ? <img src={m.image} className="h-full w-full object-cover" /> : 'немає'}
            </div>
            <input className="input !py-1.5" defaultValue={m.name} onBlur={(e) => e.target.value.trim() && e.target.value !== m.name && run(() => api.put(`/api/maps/${m.id}`, { name: e.target.value }))} />
            <FilePicker className="btn btn-sm shrink-0" label={<><ImagePlus size={14} /> {m.image ? 'Замінити' : 'Додати'}</>} accept="image/*"
              onFiles={([f]) => run(() => upload('POST', `/api/maps/${m.id}/image`, fileForm(f)), 'Зображення завантажено')} />
            <button className="btn btn-sm btn-danger btn-icon" title="Видалити карту" onClick={() => confirm(`Видалити карту ${m.name}?`) && run(() => api.del(`/api/maps/${m.id}`))}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-2 border-t border-line pt-4">
        <input className="input" placeholder="Назва нової карти" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && name.trim() && run(async () => { await api.post('/api/maps', { name }); setName(''); }, 'Карту додано')} />
        <button className="btn btn-primary shrink-0" disabled={!name.trim()} onClick={() => run(async () => { await api.post('/api/maps', { name }); setName(''); }, 'Карту додано')}>Додати карту</button>
      </div>
    </Modal>
  );
}
