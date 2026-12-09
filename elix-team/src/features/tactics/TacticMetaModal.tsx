import { useState } from 'react';
import { SIDES, TACTIC_CATEGORIES } from '../../config/categories';
import { Modal } from '../../components/Modal';
import { Field, MapSelect } from '../../components/ui';
import { useAppData } from '../../lib/AppData';

export interface TacticMeta {
  title: string;
  map_id: string;
  side: 'T' | 'CT';
  category: string;
  description: string;
}

interface Props {
  heading: string;
  initial: TacticMeta;
  submitLabel: string;
  /** Показати кнопку "Зберегти як нову" (при редагуванні існуючої тактики) */
  allowSaveAsNew?: boolean;
  onSubmit: (meta: TacticMeta, asNew: boolean) => Promise<void> | void;
  onClose: () => void;
}

/** Форма зі властивостями тактики: використовується і на дошці (збереження), і в бібліотеці (редагування) */
export function TacticMetaModal({ heading, initial, submitLabel, allowSaveAsNew, onSubmit, onClose }: Props) {
  const { maps } = useAppData();
  const [m, setM] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<TacticMeta>) => setM((s) => ({ ...s, ...p }));

  const submit = async (asNew: boolean) => {
    setBusy(true);
    try { await onSubmit(m, asNew); onClose(); } finally { setBusy(false); }
  };

  return (
    <Modal title={heading} onClose={onClose}
      footer={<>
        <button className="btn" onClick={onClose}>Скасувати</button>
        {allowSaveAsNew && <button className="btn" disabled={busy || !m.title.trim()} onClick={() => submit(true)}>Зберегти як нову</button>}
        <button className="btn btn-primary" disabled={busy || !m.title.trim()} onClick={() => submit(false)}>{submitLabel}</button>
      </>}>
      <div className="flex flex-col gap-4">
        <Field label="Назва тактики"><input className="input" autoFocus placeholder="Напр. A-execute з димами" value={m.title} onChange={(e) => set({ title: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Карта"><MapSelect maps={maps} value={m.map_id} onChange={(v) => set({ map_id: v })} /></Field>
          <Field label="Категорія">
            <select className="input" value={m.category} onChange={(e) => set({ category: e.target.value })}>
              {TACTIC_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Сторона">
          <div className="flex gap-2">
            {SIDES.map((s) => <button key={s.id} className={`tab flex-1 ${m.side === s.id ? 'tab-active' : ''}`} onClick={() => set({ side: s.id })}>{s.label}</button>)}
          </div>
        </Field>
        <Field label="Короткий опис"><textarea className="input min-h-24" placeholder="Коли використовуємо, ключові моменти…" value={m.description} onChange={(e) => set({ description: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}
