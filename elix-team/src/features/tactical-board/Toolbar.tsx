import { ArrowUpRight, Circle, CircleDot, Hand, Maximize, Minus, MousePointer2, Pencil, Redo2, Route, Trash2, Type, Undo2, ZoomIn, ZoomOut, type LucideIcon } from 'lucide-react';
import type { Tool } from './constants';

const TOOLS: { id: Tool; label: string; key: string; icon: LucideIcon }[] = [
  { id: 'select', label: 'Вибір / переміщення', key: 'V', icon: MousePointer2 },
  { id: 'pan', label: 'Рука (пересування полотна)', key: 'H', icon: Hand },
  { id: 'pen', label: 'Малювання від руки', key: 'P', icon: Pencil },
  { id: 'line', label: 'Лінія', key: 'L', icon: Minus },
  { id: 'arrow', label: 'Стрілка', key: 'A', icon: ArrowUpRight },
  { id: 'dashed', label: 'Пунктирна стрілка (маршрут)', key: 'D', icon: Route },
  { id: 'circle', label: 'Коло', key: 'C', icon: Circle },
  { id: 'zone', label: 'Зона (залите коло)', key: 'Z', icon: CircleDot },
  { id: 'text', label: 'Текстова позначка', key: 'T', icon: Type },
];
export const TOOL_HOTKEYS = Object.fromEntries(TOOLS.map((t) => [t.key.toLowerCase(), t.id])) as Record<string, Tool>;
export const toolLabel = (t: Tool) => TOOLS.find((x) => x.id === t)?.label ?? '';

function IconBtn({ icon: Icon, title, active, disabled, danger, onClick }: { icon: LucideIcon; title: string; active?: boolean; disabled?: boolean; danger?: boolean; onClick: () => void }) {
  return (
    <button title={title} aria-label={title} disabled={disabled} onClick={onClick}
      className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors disabled:pointer-events-none disabled:opacity-30 ${
        active ? 'border-brand/60 bg-brand/15 text-brand-soft' : danger ? 'border-transparent text-zinc-400 hover:bg-red-500/10 hover:text-red-400' : 'border-transparent text-zinc-400 hover:bg-panel2 hover:text-zinc-100'}`}>
      <Icon size={19} />
    </button>
  );
}

interface Props {
  tool: Tool;
  onTool: (t: Tool) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onZoom: (factor: number) => void;
  onFit: () => void;
}

export function Toolbar(p: Props) {
  return (
    <div className="flex w-[58px] shrink-0 flex-col items-center gap-1 border-r border-line bg-panel py-3">
      {TOOLS.map((t) => <IconBtn key={t.id} icon={t.icon} title={`${t.label} (${t.key})`} active={p.tool === t.id} onClick={() => p.onTool(t.id)} />)}
      <div className="my-2 h-px w-7 bg-line" />
      <IconBtn icon={Undo2} title="Скасувати (Ctrl+Z)" disabled={!p.canUndo} onClick={p.onUndo} />
      <IconBtn icon={Redo2} title="Повторити (Ctrl+Y)" disabled={!p.canRedo} onClick={p.onRedo} />
      <div className="my-2 h-px w-7 bg-line" />
      <IconBtn icon={ZoomIn} title="Збільшити" onClick={() => p.onZoom(1.25)} />
      <IconBtn icon={ZoomOut} title="Зменшити" onClick={() => p.onZoom(1 / 1.25)} />
      <IconBtn icon={Maximize} title="Вмістити карту у вікно" onClick={p.onFit} />
      <div className="mt-auto" />
      <IconBtn icon={Trash2} title="Очистити дошку" danger onClick={p.onClear} />
    </div>
  );
}
