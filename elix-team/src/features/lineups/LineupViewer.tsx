import { Pencil, Trash2 } from 'lucide-react';
import { grenadeInfo } from '../../config/categories';
import { Modal } from '../../components/Modal';
import { useAppData } from '../../lib/AppData';
import type { Lineup } from '../../types';

/** Перегляд розкидки з вбудованим HTML5-плеєром (пауза, перемотування, повноекранний режим) */
export function LineupViewer({ l, onClose, onEdit, onDelete }: { l: Lineup; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const { mapName } = useAppData();
  return (
    <Modal title={l.title} onClose={onClose} width="max-w-4xl"
      footer={<>
        <button className="btn btn-danger mr-auto" onClick={onDelete}><Trash2 size={15} /> Видалити</button>
        <button className="btn" onClick={onEdit}><Pencil size={15} /> Редагувати</button>
      </>}>
      <video src={l.video} controls autoPlay className="aspect-video w-full rounded-lg bg-black" />
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="chip">{mapName(l.map_id)}</span>
        <span className="chip">{grenadeInfo(l.grenade).label}</span>
        {l.position && <span className="chip">Позиція: {l.position}</span>}
      </div>
      {l.description && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">{l.description}</p>}
    </Modal>
  );
}
