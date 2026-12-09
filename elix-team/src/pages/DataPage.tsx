import { Download, HardDriveDownload, Trash2 } from 'lucide-react';
import { Page } from '../components/Layout';
import { useToast } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { api, useApi } from '../lib/api';

interface Backup { name: string; size: number; created: string }

export default function DataPage() {
  const toast = useToast();
  const { data, reload } = useApi<Backup[]>('/api/backups');
  const run = async (fn: () => Promise<unknown>, msg?: string) => {
    try { await fn(); msg && toast(msg); reload(); } catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <Page>
      <PageHeader title="Дані та бекап" subtitle="Резервні копії бази даних та експорт" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-1 text-sm font-semibold text-zinc-200">Експорт даних</h2>
          <p className="mb-4 text-sm text-zinc-500">Склад, карти, тактики (разом з об’єктами дошки), розкидки, тренування та графік — одним JSON-файлом. Відео й зображення лежать у <code className="text-zinc-300">server/uploads</code>.</p>
          <a href="/api/export" className="btn"><Download size={16} /> Завантажити JSON</a>
        </div>
        <div className="card p-5">
          <h2 className="mb-1 text-sm font-semibold text-zinc-200">Резервна копія бази</h2>
          <p className="mb-4 text-sm text-zinc-500">Копія файлу SQLite зберігається в <code className="text-zinc-300">server/backups</code>. Автоматична копія створюється раз на день при запуску сервера.</p>
          <button className="btn btn-primary" onClick={() => run(() => api.post('/api/backups'), 'Резервну копію створено')}><HardDriveDownload size={16} /> Створити копію зараз</button>
        </div>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="border-b border-line px-5 py-3 text-sm font-semibold text-zinc-300">Збережені копії</div>
        {!data?.length ? <p className="p-5 text-sm text-zinc-600">Копій ще немає.</p> : (
          <ul>
            {data.map((b) => (
              <li key={b.name} className="flex items-center gap-4 border-b border-line px-5 py-3 last:border-0">
                <div className="min-w-0 flex-1"><div className="truncate text-sm text-zinc-200">{b.name}</div><div className="text-xs text-zinc-500">{new Date(b.created).toLocaleString('uk-UA')} · {(b.size / 1024).toFixed(0)} КБ</div></div>
                <a className="btn btn-sm" href={`/api/backups/${b.name}`}><Download size={14} /> Завантажити</a>
                <button className="btn btn-sm btn-danger btn-icon" aria-label="Видалити копію" onClick={() => confirm('Видалити цю копію?') && run(() => api.del(`/api/backups/${b.name}`))}><Trash2 size={14} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-4 text-xs text-zinc-600">Відновлення: зупиніть застосунок і замініть <code>server/database/elix.db</code> файлом копії.</p>
    </Page>
  );
}
