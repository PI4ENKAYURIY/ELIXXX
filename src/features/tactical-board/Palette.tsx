import { useState, type ReactNode } from 'react';
import { GRENADES } from '../../config/categories';
import type { Player } from '../../types';
import { Avatar } from '../../components/ui';
import { EMOJI_FONT, EMOJI_PRESETS, type Placement } from './constants';

interface Props {
  players: Player[];
  placing: Placement | null;
  onPlace: (p: Placement | null) => void;
}

/** Елемент палітри: можна перетягнути на карту або клікнути, а потім клікнути по карті */
function Item({ placement, placing, onPlace, title, children, className = '' }: { placement: Placement; placing: Placement | null; onPlace: Props['onPlace']; title: string; children: ReactNode; className?: string }) {
  const active = placing && JSON.stringify(placing) === JSON.stringify(placement);
  return (
    <div
      draggable
      title={title}
      onDragStart={(e) => e.dataTransfer.setData('application/elix', JSON.stringify(placement))}
      onClick={() => onPlace(active ? null : placement)}
      className={`flex cursor-grab select-none items-center rounded-lg border transition-colors active:cursor-grabbing ${active ? 'border-brand bg-brand/15' : 'border-line bg-panel2 hover:border-zinc-600'} ${className}`}
    >
      {children}
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="mb-2 text-xs font-semibold text-zinc-400">{title}</h3>
    {children}
  </section>
);

export function Palette({ players, placing, onPlace }: Props) {
  const [custom, setCustom] = useState('');

  return (
    <div className="flex flex-col gap-5">
      <Section title="Гравці">
        <div className="flex flex-col gap-1.5">
          {players.map((p) => (
            <Item key={p.id} placement={{ type: 'player', playerId: p.id }} placing={placing} onPlace={onPlace} title={`${p.nickname} — перетягніть на карту`} className="gap-2.5 px-2 py-1.5">
              <Avatar player={p} size={24} />
              <span className="truncate text-sm text-zinc-100">{p.nickname}</span>
              <span className="ml-auto text-[11px] text-zinc-500">{p.role}</span>
            </Item>
          ))}
        </div>
      </Section>

      <Section title="Гранати">
        <div className="grid grid-cols-2 gap-1.5">
          {GRENADES.map((g) => (
            <Item key={g.id} placement={{ type: 'grenade', grenade: g.id }} placing={placing} onPlace={onPlace} title={g.label} className="gap-2 px-2 py-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 bg-bg text-sm" style={{ borderColor: g.color, fontFamily: EMOJI_FONT }}>{g.emoji}</span>
              <span className="text-xs text-zinc-200">{g.label}</span>
            </Item>
          ))}
        </div>
      </Section>

      <Section title="Маркери">
        <div className="grid grid-cols-8 gap-1">
          {EMOJI_PRESETS.map((e) => (
            <Item key={e} placement={{ type: 'emoji', text: e }} placing={placing} onPlace={onPlace} title={`Маркер ${e}`} className="h-8 w-full justify-center text-base">
              <span style={{ fontFamily: EMOJI_FONT }}>{e}</span>
            </Item>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5">
          <input className="input !py-1.5" maxLength={6} placeholder="Власний: емодзі або знак" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button className="btn btn-sm shrink-0" disabled={!custom.trim()} onClick={() => onPlace({ type: 'emoji', text: custom.trim() })}>Обрати</button>
        </div>
      </Section>

      {placing && <p className="rounded-lg border border-brand/30 bg-brand/10 px-3 py-2 text-xs text-brand-soft">Клікніть по карті, щоб поставити маркер. Esc — скасувати.</p>}
    </div>
  );
}
