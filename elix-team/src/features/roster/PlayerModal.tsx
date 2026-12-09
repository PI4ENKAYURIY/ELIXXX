import { useState } from 'react';
import { ROLE_SUGGESTIONS } from '../../config/roster';
import { Modal } from '../../components/Modal';
import { Field } from '../../components/ui';
import { COLOR_PRESETS } from '../tactical-board/constants';
import type { Player } from '../../types';

type Draft = Pick<Player, 'name' | 'nickname' | 'role' | 'color'>;

export function PlayerModal({ player, onSave, onClose }: { player?: Player; onSave: (d: Draft) => Promise<void>; onClose: () => void }) {
  const [d, setD] = useState<Draft>({ name: player?.name ?? '', nickname: player?.nickname ?? '', role: player?.role ?? '', color: player?.color ?? COLOR_PRESETS[0] });
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Draft>) => setD((s) => ({ ...s, ...p }));

  const submit = async () => {
    setBusy(true);
    try { await onSave(d); onClose(); } finally { setBusy(false); }
  };

  return (
    <Modal title={player ? 'Редагувати гравця' : 'Новий гравець'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Скасувати</button><button className="btn btn-primary" disabled={busy || !d.nickname.trim()} onClick={submit}>Зберегти</button></>}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Імʼя"><input className="input" autoFocus value={d.name} onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label="Ігровий нік"><input className="input" value={d.nickname} onChange={(e) => set({ nickname: e.target.value })} /></Field>
        </div>
        <Field label="Роль">
          <input className="input" list="roles" value={d.role} onChange={(e) => set({ role: e.target.value })} />
          <datalist id="roles">{ROLE_SUGGESTIONS.map((r) => <option key={r} value={r} />)}</datalist>
        </Field>
        <Field label="Колір маркера на дошці">
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_PRESETS.map((c) => <button key={c} aria-label={c} onClick={() => set({ color: c })} className="h-7 w-7 rounded-full border-2" style={{ background: c, borderColor: d.color === c ? '#fff' : 'transparent' }} />)}
            <input type="color" value={d.color} onChange={(e) => set({ color: e.target.value })} className="h-7 w-9" />
          </div>
        </Field>
      </div>
    </Modal>
  );
}
