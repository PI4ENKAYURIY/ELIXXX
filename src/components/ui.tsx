import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { MapInfo, Player } from '../types';

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 border-dashed px-6 py-14 text-center">
      <p className="font-medium text-zinc-200">{title}</p>
      {text && <p className="max-w-md text-sm text-zinc-500">{text}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export const Spinner = () => <p className="py-10 text-center text-sm text-zinc-500">Завантаження…</p>;

export function Avatar({ player, size = 40 }: { player: Pick<Player, 'avatar' | 'nickname' | 'color'>; size?: number }) {
  return player.avatar ? (
    <img src={player.avatar} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size, boxShadow: `0 0 0 2px ${player.color}` }} />
  ) : (
    <div className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: player.color, fontSize: size * 0.4 }}>
      {player.nickname.slice(0, 1).toUpperCase()}
    </div>
  );
}

export const SideBadge = ({ side }: { side: string }) => (
  <span className={`chip font-semibold ${side === 'CT' ? 'border-sky-500/40 bg-sky-500/10 text-sky-300' : 'border-amber-500/40 bg-amber-500/10 text-amber-300'}`}>{side}</span>
);

export function MapSelect({ maps, value, onChange, allLabel, className = '' }: { maps: MapInfo[]; value: string; onChange: (v: string) => void; allLabel?: string; className?: string }) {
  return (
    <select className={`input ${className}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {allLabel && <option value="">{allLabel}</option>}
      {maps.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
    </select>
  );
}

/** Файл-інпут у вигляді кнопки */
export function FilePicker({ label, accept, multiple, onFiles, className = 'btn' }: { label: ReactNode; accept: string; multiple?: boolean; onFiles: (files: File[]) => void; className?: string }) {
  return (
    <label className={`${className} cursor-pointer`}>
      {label}
      <input type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; if (f.length) onFiles(f); }} />
    </label>
  );
}

export const TextLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="text-sm text-brand-soft hover:underline">{children}</Link>
);
