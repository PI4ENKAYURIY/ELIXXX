import { Upload } from 'lucide-react';
import { useState } from 'react';
import { GRENADES } from '../../config/categories';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toast';
import { Field, FilePicker, MapSelect } from '../../components/ui';
import { upload } from '../../lib/api';
import { useAppData } from '../../lib/AppData';
import type { Lineup } from '../../types';

interface Props {
  lineup?: Lineup; // якщо задано — редагування
  defaults?: { map_id?: string; grenade?: string };
  onDone: () => void;
  onClose: () => void;
}

export function LineupFormModal({ lineup, defaults, onDone, onClose }: Props) {
  const { maps } = useAppData();
  const toast = useToast();
  const [f, setF] = useState({
    map_id: lineup?.map_id ?? defaults?.map_id ?? maps[0]?.id ?? '',
    grenade: lineup?.grenade ?? defaults?.grenade ?? 'smoke',
    title: lineup?.title ?? '',
    position: lineup?.position ?? '',
    description: lineup?.description ?? '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const set = (p: Partial<typeof f>) => setF((s) => ({ ...s, ...p }));

  const canSave = f.title.trim() && f.map_id && (lineup || file) && progress === null;

  const submit = async () => {
    const form = new FormData();
    Object.entries(f).forEach(([k, v]) => form.append(k, v));
    if (file) form.append('video', file);
    setProgress(0);
    try {
      await upload(lineup ? 'PUT' : 'POST', lineup ? `/api/lineups/${lineup.id}` : '/api/lineups', form, setProgress);
      toast(lineup ? 'Розкидку оновлено' : 'Розкидку додано');
      onDone();
    } catch (e: any) {
      toast(e.message, 'error');
      setProgress(null);
    }
  };

  return (
    <Modal title={lineup ? 'Редагувати розкидку' : 'Нова розкидка'} onClose={progress === null ? onClose : () => {}}
      footer={<><button className="btn" disabled={progress !== null} onClick={onClose}>Скасувати</button><button className="btn btn-primary" disabled={!canSave} onClick={submit}>{progress !== null ? `Завантаження ${Math.round(progress * 100)}%` : 'Зберегти'}</button></>}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Карта"><MapSelect maps={maps} value={f.map_id} onChange={(v) => set({ map_id: v })} /></Field>
          <Field label="Тип гранати">
            <select className="input" value={f.grenade} onChange={(e) => set({ grenade: e.target.value })}>{GRENADES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select>
          </Field>
        </div>
        <Field label="Назва розкидки"><input className="input" autoFocus placeholder="Напр. Window Smoke" value={f.title} onChange={(e) => set({ title: e.target.value })} /></Field>
        <Field label="Позиція, з якої кидається"><input className="input" placeholder="Напр. T Spawn / Ramp" value={f.position} onChange={(e) => set({ position: e.target.value })} /></Field>
        <Field label="Короткий опис"><textarea className="input min-h-20" placeholder="Куди цілитись, jump-throw, на що звернути увагу…" value={f.description} onChange={(e) => set({ description: e.target.value })} /></Field>
        <Field label={lineup ? 'Замінити відео (необов’язково)' : 'Відео (MP4 або WebM)'}>
          <div className="flex items-center gap-3">
            <FilePicker className="btn" label={<><Upload size={15} /> Обрати файл</>} accept="video/mp4,video/webm,.mp4,.webm" onFiles={([x]) => setFile(x)} />
            <span className="truncate text-sm text-zinc-500">{file ? `${file.name} (${(file.size / 1048576).toFixed(1)} МБ)` : lineup ? lineup.video_name : 'Файл не обрано'}</span>
          </div>
          {progress !== null && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full bg-brand transition-all" style={{ width: `${progress * 100}%` }} /></div>}
        </Field>
      </div>
    </Modal>
  );
}
