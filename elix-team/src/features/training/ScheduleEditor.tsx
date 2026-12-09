import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '../../components/Toast';
import { api } from '../../lib/api';
import { WEEKDAYS } from '../../lib/date';
import type { ScheduleSlot } from '../../types';

/** Регулярний графік: дні й час редагуються. Кнопка нижче створює тренування за графіком у календарі. */
export function ScheduleEditor({ onGenerated }: { onGenerated: () => void }) {
  const toast = useToast();
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [dirty, setDirty] = useState(false);
  const [weeks, setWeeks] = useState(4);

  useEffect(() => { api.get<ScheduleSlot[]>('/api/schedule').then(setSlots).catch((e) => toast(e.message, 'error')); }, [toast]);

  const update = (i: number, p: Partial<ScheduleSlot>) => { setSlots((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x))); setDirty(true); };

  const save = async () => {
    try { setSlots(await api.put<ScheduleSlot[]>('/api/schedule', slots)); setDirty(false); toast('Графік збережено'); } catch (e: any) { toast(e.message, 'error'); }
  };
  const generate = async () => {
    try {
      if (dirty) await save();
      const r = await api.post<{ created: number }>('/api/schedule/generate', { weeks });
      toast(r.created ? `Створено тренувань: ${r.created}` : 'Усі тренування за графіком вже є в календарі');
      onGenerated();
    } catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <div className="card p-4">
      <h2 className="mb-3 text-sm font-semibold text-zinc-300">Регулярний графік</h2>
      <div className="flex flex-col gap-2">
        {slots.map((s, i) => (
          <div key={s.id ?? `n${i}`} className="flex items-center gap-2">
            <select className="input !py-1.5" value={s.weekday} onChange={(e) => update(i, { weekday: Number(e.target.value) })}>{WEEKDAYS.map((d, k) => <option key={d} value={k + 1}>{d}</option>)}</select>
            <input type="time" className="input !w-28 !py-1.5" value={s.time} onChange={(e) => update(i, { time: e.target.value })} />
            <input type="number" min={15} step={15} title="Тривалість, хв" className="input !w-20 !py-1.5" value={s.duration} onChange={(e) => update(i, { duration: Number(e.target.value) })} />
            <button className="btn btn-sm btn-icon btn-danger" aria-label="Видалити день" onClick={() => { setSlots((x) => x.filter((_, j) => j !== i)); setDirty(true); }}><Trash2 size={14} /></button>
          </div>
        ))}
        {slots.length === 0 && <p className="text-sm text-zinc-600">Графік порожній. Додайте дні тренувань.</p>}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-sm" onClick={() => { setSlots((s) => [...s, { weekday: 1, time: '19:00', duration: 120 }]); setDirty(true); }}><Plus size={14} /> Додати день</button>
        <button className="btn btn-sm btn-primary" disabled={!dirty} onClick={save}>Зберегти графік</button>
      </div>
      <div className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-sm text-zinc-400">
        <span>Створити тренування на</span>
        <input type="number" min={1} max={26} className="input !w-16 !py-1" value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} />
        <span>тиж.</span>
        <button className="btn btn-sm ml-auto" disabled={slots.length === 0} onClick={generate}>Створити</button>
      </div>
    </div>
  );
}
