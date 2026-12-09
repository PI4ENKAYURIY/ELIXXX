import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Page } from '../components/Layout';
import { PageHeader } from '../components/ui';
import { useApi } from '../lib/api';
import { toDateStr } from '../lib/date';
import { MonthCalendar } from '../features/training/MonthCalendar';
import { ScheduleEditor } from '../features/training/ScheduleEditor';
import { TrainingModal } from '../features/training/TrainingModal';
import { UpcomingList } from '../features/training/UpcomingList';
import type { Training } from '../types';

export default function TrainingPage() {
  const { data, reload } = useApi<Training[]>('/api/trainings');
  const upcoming = useApi<Training[]>('/api/trainings?upcoming=1&limit=6');
  const [month, setMonth] = useState(new Date());
  const [modal, setModal] = useState<{ training?: Training; date: string } | null>(null);

  const refresh = () => { reload(); upcoming.reload(); };

  return (
    <Page>
      <PageHeader title="Training" subtitle="Графік командних тренувань"
        actions={<button className="btn btn-primary" onClick={() => setModal({ date: toDateStr(new Date()) })}><Plus size={16} /> Нове тренування</button>} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <MonthCalendar month={month} trainings={data ?? []} onMonth={setMonth} onDay={(date) => setModal({ date })} onTraining={(training) => setModal({ training, date: training.date })} />
        <div className="flex flex-col gap-6">
          <div className="card p-4">
            <h2 className="mb-3 text-sm font-semibold text-zinc-300">Найближчі</h2>
            <UpcomingList items={upcoming.data ?? []} onOpen={(training) => setModal({ training, date: training.date })} />
          </div>
          <ScheduleEditor onGenerated={refresh} />
        </div>
      </div>
      {modal && <TrainingModal training={modal.training} defaultDate={modal.date} onClose={() => setModal(null)} onSaved={() => { setModal(null); refresh(); }} />}
    </Page>
  );
}
