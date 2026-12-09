import { Copy, Route, Trash2 } from 'lucide-react';
import type { BoardObject } from '../../types';
import { COLOR_PRESETS, type DrawStyle, type Tool } from './constants';
import { toolLabel } from './Toolbar';

interface Props {
  tool: Tool;
  style: DrawStyle;
  selected: BoardObject | null;
  onStyle: (patch: Partial<DrawStyle>) => void;
  onPatch: (patch: Partial<BoardObject>, mergeKey?: string) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onRoute: () => void;
}

const DRAW_TOOLS: Tool[] = ['pen', 'line', 'arrow', 'dashed', 'circle', 'zone', 'text'];

function Slider({ label, value, min, max, step = 1, onChange, suffix = '' }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-zinc-400"><span>{label}</span><span className="text-zinc-500">{Math.round(value * 100) / 100}{suffix}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-pink-500" />
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <button onClick={onClick} className={`btn btn-sm flex-1 ${on ? '!border-brand/60 !bg-brand/15 !text-brand-soft' : ''}`}>{label}</button>;
}

export function PropertiesPanel({ tool, style, selected, onStyle, onPatch, onDelete, onDuplicate, onRoute }: Props) {
  const drawing = DRAW_TOOLS.includes(tool);
  const type = selected?.type;

  if (!selected && !drawing) {
    return (
      <p className="text-xs leading-relaxed text-zinc-500">
        Оберіть обʼєкт на карті, щоб змінити його колір, товщину чи прозорість. Колесо миші — масштаб, Пробіл + перетягування — пересування полотна. Delete — видалити, Ctrl+D — дублювати.
      </p>
    );
  }

  const cur = selected ?? { ...style, text: '', fontSize: 0 };
  const hasColor = !selected || ['pen', 'line', 'circle', 'text'].includes(type!);
  const hasWidth = !selected ? tool !== 'text' : ['pen', 'line', 'circle'].includes(type!);
  const set = (p: Partial<DrawStyle>) => onStyle(p);

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xs font-semibold text-zinc-400">{selected ? 'Вибраний обʼєкт' : toolLabel(tool)}</h3>

      {hasColor && (
        <div>
          <label className="label">Колір</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {COLOR_PRESETS.map((c) => (
              <button key={c} aria-label={c} onClick={() => set({ color: c })} className="h-6 w-6 rounded-full border-2" style={{ background: c, borderColor: cur.color.toLowerCase() === c ? '#fff' : 'transparent' }} />
            ))}
            <input type="color" value={cur.color} onChange={(e) => set({ color: e.target.value })} className="h-6 w-8" title="Власний колір" />
          </div>
        </div>
      )}

      {hasWidth && <Slider label="Товщина" value={cur.width} min={1} max={20} onChange={(v) => set({ width: v })} suffix=" px" />}
      {(!selected || type !== 'player') && <Slider label="Прозорість" value={cur.opacity} min={0.1} max={1} step={0.05} onChange={(v) => set({ opacity: v })} />}

      {selected && (type === 'line') && (
        <div className="flex gap-1.5">
          <Toggle label="Стрілка" on={!!selected.arrow} onClick={() => onPatch({ arrow: !selected.arrow })} />
          <Toggle label="Пунктир" on={!!selected.dash} onClick={() => onPatch({ dash: !selected.dash })} />
        </div>
      )}
      {selected && type === 'circle' && (
        <div className="flex gap-1.5">
          <Toggle label="Зона (заливка)" on={!!selected.filled} onClick={() => onPatch({ filled: !selected.filled })} />
          <Toggle label="Пунктир" on={!!selected.dash} onClick={() => onPatch({ dash: !selected.dash })} />
        </div>
      )}

      {selected && type === 'text' && (
        <>
          <div>
            <label className="label">Текст</label>
            <input className="input" autoFocus value={selected.text ?? ''} onChange={(e) => onPatch({ text: e.target.value }, 'text')} />
          </div>
          <Slider label="Розмір шрифту" value={selected.fontSize ?? 26} min={12} max={80} onChange={(v) => onPatch({ fontSize: v }, 'fs')} />
        </>
      )}
      {selected && type === 'emoji' && <Slider label="Розмір" value={selected.fontSize ?? 36} min={16} max={120} onChange={(v) => onPatch({ fontSize: v }, 'fs')} />}

      {selected && (type === 'player' || type === 'grenade') && (
        <button className="btn btn-sm" onClick={onRoute} title="Потім клікніть/перетягніть по карті — стрілка піде від цього маркера">
          <Route size={15} /> {type === 'player' ? 'Намалювати маршрут' : 'Напрямок польоту / приземлення'}
        </button>
      )}

      {selected && (
        <div className="flex gap-1.5 border-t border-line pt-3">
          <button className="btn btn-sm flex-1" onClick={onDuplicate}><Copy size={14} /> Дублювати</button>
          <button className="btn btn-sm btn-danger flex-1" onClick={onDelete}><Trash2 size={14} /> Видалити</button>
        </div>
      )}
    </div>
  );
}
