import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHS, toDateStr, WEEKDAYS_SHORT } from '../../lib/date';
import type { Training } from '../../types';

interface Props {
  month: Date; // будь-яка дата потрібного місяця
  trainings: Training[];
  onMonth: (d: Date) => void;
  onDay: (date: string) => void;
  onTraining: (t: Training) => void;
}

export function MonthCalendar({ month, trainings, onMonth, onDay, onTraining }: Props) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // тиждень починається з понеділка
  const cells = Array.from({ length: 42 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), 1 - offset + i));
  const today = toDateStr(new Date());
  const byDate = new Map<string, Training[]>();
  trainings.forEach((t) => byDate.set(t.date, [...(byDate.get(t.date) ?? []), t]));

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-base font-semibold text-zinc-100">{MONTHS[first.getMonth()]} {first.getFullYear()}</h2>
        <div className="flex gap-1.5">
          <button className="btn btn-sm btn-icon" aria-label="Попередній місяць" onClick={() => onMonth(new Date(first.getFullYear(), first.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
          <button className="btn btn-sm" onClick={() => onMonth(new Date())}>Сьогодні</button>
          <button className="btn btn-sm btn-icon" aria-label="Наступний місяць" onClick={() => onMonth(new Date(first.getFullYear(), first.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b border-line text-center text-xs text-zinc-500">
        {WEEKDAYS_SHORT.map((d) => <div key={d} className="py-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          const ds = toDateStr(d);
          const inMonth = d.getMonth() === first.getMonth();
          const items = byDate.get(ds) ?? [];
          return (
            <div key={ds} onClick={() => onDay(ds)}
              className={`min-h-[104px] cursor-pointer border-b border-r border-line p-1.5 transition-colors hover:bg-panel2 ${i % 7 === 6 ? 'border-r-0' : ''} ${inMonth ? '' : 'bg-bg/50'}`}>
              <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs ${ds === today ? 'bg-brand font-semibold text-white' : inMonth ? 'text-zinc-300' : 'text-zinc-700'}`}>{d.getDate()}</div>
              <div className="flex flex-col gap-1">
                {items.map((t) => (
                  <button key={t.id} onClick={(e) => { e.stopPropagation(); onTraining(t); }}
                    className="truncate rounded-md border border-violet-500/30 bg-violet-500/15 px-1.5 py-0.5 text-left text-[11px] text-violet-200 hover:border-violet-400">
                    <b>{t.time}</b> {t.title}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
