import { useState } from 'react';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toast';
import { Avatar, Field } from '../../components/ui';
import { api } from '../../lib/api';
import { useAppData } from '../../lib/AppData';
import type { Attendance, Training } from '../../types';

const OPTIONS: { id: Attendance; label: string; cls: string }[] = [
  { id: 'yes', label: 'Буде', cls: '!border-emerald-500/60 !bg-emerald-500/15 !text-emerald-300' },
  { id: 'maybe', label: 'Можливо', cls: '!border-amber-500/60 !bg-amber-500/15 !text-amber-300' },
  { id: 'no', label: 'Не буде', cls: '!border-red-500/60 !bg-red-500/15 !text-red-300' },
];

interface Props {
  training?: Training;
  defaultDate: string;
  onSaved: () => void;
  onClose: () => void;
}

export function TrainingModal({ training, defaultDate, onSaved, onClose }: Props) {
  const { players, maps } = useAppData();
  const toast = useToast();
  const [f, setF] = useState({
    title: training?.title ?? 'Тренування',
    date: training?.date ?? defaultDate,
    time: training?.time ?? '19:00',
    duration: training?.duration ?? 120,
    map_id: training?.map_id ?? '',
    description: training?.description ?? '',
    plan: training?.plan ?? '',
    attendance: training?.attendance ?? ({} as Record<string, Attendance>),
  });
  const set = (p: Partial<typeof f>) => setF((s) => ({ ...s, ...p }));
  const setAtt = (pid: number, a: Attendance) => set({ attendance: { ...f.attendance, [pid]: f.attendance[pid] === a ? (undefined as never) : a } });

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    try { await fn(); toast(msg); onSaved(); } catch (e: any) { toast(e.message, 'error'); }
  };
  const save = () => run(() => (training ? api.put(`/api/trainings/${training.id}`, f) : api.post('/api/trainings', f)), 'Тренування збережено');
  const remove = () => confirm('Видалити це тренування?') && run(() => api.del(`/api/trainings/${training!.id}`), 'Тренування видалено');

  return (
    <Modal title={training ? 'Тренування' : 'Нове тренування'} onClose={onClose} width="max-w-2xl"
      footer={<>
        {training && <button className="btn btn-danger mr-auto" onClick={remove}>Видалити</button>}
        <button className="btn" onClick={onClose}>Скасувати</button>
        <button className="btn btn-primary" disabled={!f.date || !f.time} onClick={save}>Зберегти</button>
      </>}>
      <div className="flex flex-col gap-4">
        <Field label="Назва"><input className="input" value={f.title} onChange={(e) => set({ title: e.target.value })} /></Field>
        <div className="grid grid-cols-4 gap-3">
          <Field label="Дата"><input type="date" className="input" value={f.date} onChange={(e) => set({ date: e.target.value })} /></Field>
          <Field label="Час"><input type="time" className="input" value={f.time} onChange={(e) => set({ time: e.target.value })} /></Field>
          <Field label="Тривалість, хв"><input type="number" min={15} step={15} className="input" value={f.duration} onChange={(e) => set({ duration: Number(e.target.value) })} /></Field>
          <Field label="Карта">
            <select className="input" value={f.map_id} onChange={(e) => set({ map_id: e.target.value })}>
              <option value="">Без карти</option>{maps.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Опис"><textarea className="input min-h-16" value={f.description} onChange={(e) => set({ description: e.target.value })} /></Field>
        <Field label="План тренування"><textarea className="input min-h-28" placeholder={'1. Розминка (DM)\n2. Відпрацювання A-execute\n3. Скрім'} value={f.plan} onChange={(e) => set({ plan: e.target.value })} /></Field>
        <Field label="Присутність">
          <div className="flex flex-col gap-1.5">
            {players.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-lg border border-line bg-panel2 px-3 py-2">
                <Avatar player={p} size={24} /><span className="w-32 truncate text-sm">{p.nickname}</span>
                <div className="ml-auto flex gap-1.5">
                  {OPTIONS.map((o) => <button key={o.id} className={`btn btn-sm ${f.attendance[p.id] === o.id ? o.cls : ''}`} onClick={() => setAtt(p.id, o.id)}>{o.label}</button>)}
                </div>
              </div>
            ))}
          </div>
        </Field>
      </div>
    </Modal>
  );
}
