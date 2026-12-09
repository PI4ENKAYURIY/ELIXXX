import { Download, Map as MapIcon, Save, ImagePlus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categoryLabel } from '../config/categories';
import { useToast } from '../components/Toast';
import { FilePicker, MapSelect, SideBadge } from '../components/ui';
import { api, fileForm, upload } from '../lib/api';
import { useAppData } from '../lib/AppData';
import { BoardCanvas, type BoardCanvasHandle } from '../features/tactical-board/BoardCanvas';
import { DEFAULT_STYLE, uid, type DrawStyle, type Placement, type Tool } from '../features/tactical-board/constants';
import { MapManager } from '../features/tactical-board/MapManager';
import { Palette } from '../features/tactical-board/Palette';
import { PropertiesPanel } from '../features/tactical-board/PropertiesPanel';
import { Toolbar, TOOL_HOTKEYS } from '../features/tactical-board/Toolbar';
import { useHistory } from '../features/tactical-board/useHistory';
import { TacticMetaModal, type TacticMeta } from '../features/tactics/TacticMetaModal';
import type { BoardObject, Tactic } from '../types';

const EMPTY_META: Omit<TacticMeta, 'map_id'> = { title: '', side: 'T', category: 'executes', description: '' };

export default function BoardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { players, maps, reloadMaps } = useAppData();

  const hist = useHistory<BoardObject[]>([]);
  const objects = hist.state;
  const canvasRef = useRef<BoardCanvasHandle>(null);

  const [tool, setToolRaw] = useState<Tool>('select');
  const [style, setStyle] = useState<DrawStyle>(DEFAULT_STYLE);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [placing, setPlacing] = useState<Placement | null>(null);
  const [route, setRoute] = useState<{ x: number; y: number; color: string } | null>(null);

  const [mapId, setMapId] = useState('');
  const [meta, setMeta] = useState(EMPTY_META);
  const [tacticId, setTacticId] = useState<number | null>(null);
  const loadedId = useRef<number | null>(null);

  const [saveOpen, setSaveOpen] = useState(false);
  const [mapsOpen, setMapsOpen] = useState(false);

  const map = maps.find((m) => m.id === mapId);
  const selected = objects.find((o) => o.id === selectedId) ?? null;

  // Карта за замовчуванням — перша зі списку
  useEffect(() => { if (!mapId && maps.length) setMapId(maps[0].id); }, [maps, mapId]);

  // Відкриття збереженої тактики (/board/:id) або порожньої дошки (/board)
  useEffect(() => {
    if (!id) {
      hist.reset([]); setTacticId(null); loadedId.current = null; setMeta(EMPTY_META); setSelectedId(null);
      return;
    }
    if (Number(id) === loadedId.current) return; // щойно збережена — вже відкрита
    api.get<Tactic>(`/api/tactics/${id}`)
      .then((t) => {
        hist.reset(t.board.objects);
        setMapId(t.map_id); setTacticId(t.id); loadedId.current = t.id; setSelectedId(null);
        setMeta({ title: t.title, side: t.side, category: t.category, description: t.description });
      })
      .catch((e) => toast(e.message, 'error'));
  }, [id, hist.reset, toast]);

  // ---------- Дії ----------
  const changeTool = useCallback((t: Tool) => {
    setToolRaw(t); setPlacing(null); setRoute(null);
    if (t !== 'select') setSelectedId(null);
  }, []);

  const patchSelected = useCallback((p: Partial<BoardObject>, mergeKey?: string) => {
    if (!selectedId) return;
    hist.set((prev) => prev.map((o) => (o.id === selectedId ? { ...o, ...p } : o)), mergeKey);
  }, [selectedId, hist.set]);

  /** Зміна кольору/товщини/прозорості: оновлює і стиль за замовчуванням, і вибраний обʼєкт */
  const changeStyle = (p: Partial<DrawStyle>) => {
    setStyle((s) => ({ ...s, ...p }));
    patchSelected(p, `style-${Object.keys(p)[0]}`);
  };

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    hist.set((prev) => prev.filter((o) => o.id !== selectedId));
    setSelectedId(null);
  }, [selectedId, hist.set]);

  const duplicateSelected = useCallback(() => {
    if (!selected) return;
    const copy = { ...selected, id: uid(), x: selected.x + 24, y: selected.y + 24 };
    hist.set((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  }, [selected, hist.set]);

  const clearBoard = () => {
    if (objects.length && confirm('Очистити дошку? Це можна скасувати (Ctrl+Z).')) { hist.set([]); setSelectedId(null); }
  };

  // Гарячі клавіші
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      const k = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (k === 'z') { e.preventDefault(); e.shiftKey ? hist.redo() : hist.undo(); }
        else if (k === 'y') { e.preventDefault(); hist.redo(); }
        else if (k === 'd') { e.preventDefault(); duplicateSelected(); }
        return;
      }
      if (k === 'delete' || k === 'backspace') deleteSelected();
      else if (k === 'escape') { changeTool('select'); setSelectedId(null); }
      else if (TOOL_HOTKEYS[k]) changeTool(TOOL_HOTKEYS[k]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hist.undo, hist.redo, deleteSelected, duplicateSelected, changeTool]);

  // ---------- Збереження та експорт ----------
  const save = async (m: TacticMeta, asNew: boolean) => {
    try {
      const body = { ...m, board: { version: 1, objects }, preview: canvasRef.current?.getImage(0.75) };
      const t = tacticId && !asNew ? await api.put<Tactic>(`/api/tactics/${tacticId}`, body) : await api.post<Tactic>('/api/tactics', body);
      loadedId.current = t.id;
      setTacticId(t.id); setMapId(t.map_id);
      setMeta({ title: t.title, side: t.side, category: t.category, description: t.description });
      toast('Тактику збережено');
      navigate(`/board/${t.id}`, { replace: true });
    } catch (e: any) { toast(e.message, 'error'); throw e; }
  };

  const exportPng = () => {
    const url = canvasRef.current?.getImage(1.5);
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meta.title || 'tactic'}-${map?.name ?? mapId}.png`.replace(/\s+/g, '_');
    a.click();
  };

  const uploadMapImage = async (f: File) => {
    try { await upload('POST', `/api/maps/${mapId}/image`, fileForm(f)); reloadMaps(); toast('Зображення карти завантажено'); }
    catch (e: any) { toast(e.message, 'error'); }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Верхня панель */}
      <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-panel px-4 py-2.5">
        <div className="w-44"><MapSelect maps={maps} value={mapId} onChange={setMapId} /></div>
        <button className="btn btn-sm" onClick={() => setMapsOpen(true)}><MapIcon size={14} /> Карти</button>
        <div className="mx-2 flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium text-zinc-100">{meta.title || 'Нова тактика'}</span>
          {tacticId && <><SideBadge side={meta.side} /><span className="chip">{categoryLabel(meta.category)}</span></>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn" onClick={exportPng}><Download size={16} /> Експорт PNG</button>
          <button className="btn btn-primary" onClick={() => setSaveOpen(true)}><Save size={16} /> {tacticId ? 'Зберегти' : 'Зберегти тактику'}</button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <Toolbar tool={tool} onTool={changeTool} canUndo={hist.canUndo} canRedo={hist.canRedo} onUndo={hist.undo} onRedo={hist.redo}
          onClear={clearBoard} onZoom={(f) => canvasRef.current?.zoomBy(f)} onFit={() => canvasRef.current?.fit()} />

        <div className="relative flex min-w-0 flex-1 flex-col">
          <BoardCanvas ref={canvasRef} objects={objects} onChange={hist.set} tool={tool} setTool={changeTool} style={style}
            selectedId={selectedId} onSelect={setSelectedId} placing={placing} onPlaced={() => setPlacing(null)}
            mapImage={map?.image ?? null} players={players} routeOrigin={route} onRouteDone={() => setRoute(null)} />

          {map && !map.image && (
            <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-violet-500/40 bg-panel/95 px-4 py-2.5 text-sm shadow-xl backdrop-blur">
              <span className="text-zinc-300">Для карти <b className="text-white">{map.name}</b> ще немає зображення</span>
              <FilePicker className="btn btn-primary btn-sm" label={<><ImagePlus size={14} /> Завантажити</>} accept="image/*" onFiles={([f]) => uploadMapImage(f)} />
            </div>
          )}
        </div>

        {/* Права панель */}
        <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-line bg-panel p-4">
          <PropertiesPanel tool={tool} style={style} selected={selected} onStyle={changeStyle} onPatch={patchSelected}
            onDelete={deleteSelected} onDuplicate={duplicateSelected}
            onRoute={() => { if (selected) { setRoute({ x: selected.x, y: selected.y, color: selected.color }); setSelectedId(null); } }} />
          <div className="border-t border-line pt-4"><Palette players={players} placing={placing} onPlace={(p) => { setPlacing(p); setRoute(null); }} /></div>
        </aside>
      </div>

      {saveOpen && (
        <TacticMetaModal
          heading={tacticId ? 'Зберегти тактику' : 'Нова тактика'}
          initial={{ ...meta, map_id: mapId }}
          submitLabel={tacticId ? 'Оновити' : 'Зберегти'}
          allowSaveAsNew={!!tacticId}
          onSubmit={save}
          onClose={() => setSaveOpen(false)}
        />
      )}
      {mapsOpen && <MapManager onClose={() => setMapsOpen(false)} />}
    </div>
  );
}

