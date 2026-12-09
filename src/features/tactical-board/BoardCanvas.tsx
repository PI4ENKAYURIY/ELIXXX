import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Image as KImage, Layer, Line, Rect, Stage, Transformer } from 'react-konva';
import type Konva from 'konva';
import { grenadeInfo } from '../../config/categories';
import type { BoardObject, Player } from '../../types';
import { BoardObjectNode } from './BoardObjectNode';
import { baseObject, BOARD_SIZE, type DrawStyle, type Placement, type Tool } from './constants';
import { useImage } from './useImage';

export interface BoardCanvasHandle {
  /** PNG data URL усієї карти з обʼєктами (незалежно від поточного масштабу) */
  getImage(pixelRatio: number): string;
  zoomBy(factor: number): void;
  fit(): void;
}

interface Props {
  objects: BoardObject[];
  onChange: (updater: (prev: BoardObject[]) => BoardObject[], mergeKey?: string) => void;
  tool: Tool;
  setTool: (t: Tool) => void;
  style: DrawStyle;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  placing: Placement | null;
  onPlaced: () => void;
  mapImage: string | null;
  players: Player[];
  /** Якщо задано — наступне перетягування малює пунктирну стрілку-маршрут із цієї точки */
  routeOrigin: { x: number; y: number; color: string } | null;
  onRouteDone: () => void;
}

type Pt = { x: number; y: number };

/** Створює обʼєкт гравця / гранати / емодзі з панелі */
function fromPlacement(pl: Placement, p: Pt, players: Player[], style: DrawStyle): BoardObject {
  if (pl.type === 'player') {
    const pr = players.find((x) => x.id === pl.playerId);
    return { ...baseObject('player', p.x, p.y, style), opacity: 1, color: pr?.color ?? '#fff', playerId: pl.playerId, label: pr?.nickname ?? '?' };
  }
  if (pl.type === 'grenade') return { ...baseObject('grenade', p.x, p.y, style), opacity: 1, color: grenadeInfo(pl.grenade).color, kind: pl.grenade };
  return { ...baseObject('emoji', p.x, p.y, style), opacity: 1, text: pl.text, fontSize: 36 };
}

// Сітка-заглушка, поки для карти немає зображення
const GRID = Array.from({ length: BOARD_SIZE / 64 + 1 }, (_, i) => i * 64);

/** Знаходить id обʼєкта дошки, по якому клікнули (піднімаємось від дочірніх фігур до групи) */
function findObjectId(node: Konva.Node, stage: Konva.Stage): string | null | '__tr' {
  let n: Konva.Node | null = node;
  while (n && n !== stage) {
    if (n.className === 'Transformer') return '__tr';
    if (n.id()) return n.id();
    n = n.getParent();
  }
  return null;
}

export const BoardCanvas = forwardRef<BoardCanvasHandle, Props>(function BoardCanvas(props, ref) {
  const { objects, onChange, tool, setTool, style, selectedId, onSelect, placing, onPlaced, mapImage, players, routeOrigin, onRouteDone } = props;

  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, Konva.Node>>({});
  const fitted = useRef(false);

  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [draft, setDraft] = useState<BoardObject | null>(null); // обʼєкт, який зараз малюється
  const [space, setSpace] = useState(false);

  const img = useImage(mapImage);
  const panning = tool === 'pan' || space;
  const selected = objects.find((o) => o.id === selectedId) ?? null;

  // ---------- Розмір, масштаб, переміщення ----------
  useEffect(() => {
    const el = wrapRef.current!;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = useCallback(() => {
    if (!size.w) return;
    const s = (Math.min(size.w, size.h) / BOARD_SIZE) * 0.96;
    setView({ scale: s, x: (size.w - BOARD_SIZE * s) / 2, y: (size.h - BOARD_SIZE * s) / 2 });
  }, [size]);

  useEffect(() => {
    if (size.w && !fitted.current) { fitted.current = true; fit(); }
  }, [size, fit]);

  /** Масштаб відносно точки (за замовчуванням — центр вікна) */
  const zoomAt = useCallback((factor: number, center?: Pt) => {
    setView((v) => {
      const s = Math.min(6, Math.max(0.2, v.scale * factor));
      const c = center ?? { x: size.w / 2, y: size.h / 2 };
      const mx = (c.x - v.x) / v.scale;
      const my = (c.y - v.y) / v.scale;
      return { scale: s, x: c.x - mx * s, y: c.y - my * s };
    });
  }, [size]);

  // Пробіл = тимчасова "рука"
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
    const down = (e: KeyboardEvent) => { if (e.code === 'Space' && !typing(e.target)) { e.preventDefault(); setSpace(true); } };
    const up = (e: KeyboardEvent) => e.code === 'Space' && setSpace(false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  // ---------- Виділення та трансформер (поворот / масштаб) ----------
  const reg = useCallback((id: string, n: Konva.Node | null) => {
    if (n) nodeRefs.current[id] = n; else delete nodeRefs.current[id];
  }, []);

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = tool === 'select' && selectedId ? nodeRefs.current[selectedId] : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, objects, tool]);

  const patch = useCallback((id: string, p: Partial<BoardObject>) => onChange((prev) => prev.map((o) => (o.id === id ? { ...o, ...p } : o))), [onChange]);
  const add = (o: BoardObject) => onChange((prev) => [...prev, o]);
  const pointer = (): Pt => stageRef.current?.getRelativePointerPosition() ?? { x: 0, y: 0 };

  // ---------- Миша: малювання ----------
  const onDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (panning) return;
    if ('button' in e.evt && e.evt.button !== 0) return;
    const p = pointer();

    if (placing) { add(fromPlacement(placing, p, players, style)); onPlaced(); return; }

    if (routeOrigin) {
      setDraft({ ...baseObject('line', routeOrigin.x, routeOrigin.y, { color: routeOrigin.color, width: style.width, opacity: 1 }), points: [0, 0, p.x - routeOrigin.x, p.y - routeOrigin.y], arrow: true, dash: true });
      return;
    }

    switch (tool) {
      case 'select': {
        const id = findObjectId(e.target, stageRef.current!);
        if (id !== '__tr') onSelect(id);
        break;
      }
      case 'pen':
        setDraft({ ...baseObject('pen', p.x, p.y, style), points: [0, 0] });
        break;
      case 'line':
      case 'arrow':
      case 'dashed':
        setDraft({ ...baseObject('line', p.x, p.y, style), points: [0, 0, 0, 0], arrow: tool !== 'line', dash: tool === 'dashed' });
        break;
      case 'circle':
      case 'zone':
        setDraft({ ...baseObject('circle', p.x, p.y, style), radius: 0, filled: tool === 'zone' });
        break;
      case 'text': {
        const t: BoardObject = { ...baseObject('text', p.x, p.y, style), text: 'Текст', fontSize: 26 };
        add(t);
        onSelect(t.id); // назву можна змінити в панелі властивостей
        setTool('select');
        break;
      }
    }
  };

  const onMove = () => {
    if (!draft) return;
    const p = pointer();
    setDraft((d) => {
      if (!d) return d;
      if (d.type === 'pen') {
        const pts = d.points!;
        const nx = p.x - d.x, ny = p.y - d.y;
        if (Math.hypot(nx - pts[pts.length - 2], ny - pts[pts.length - 1]) < 2 / view.scale) return d;
        return { ...d, points: [...pts, nx, ny] };
      }
      if (d.type === 'line') return { ...d, points: [0, 0, p.x - d.x, p.y - d.y] };
      if (d.type === 'circle') return { ...d, radius: Math.hypot(p.x - d.x, p.y - d.y) };
      return d;
    });
  };

  const onUp = () => {
    if (!draft) return;
    const d = draft;
    setDraft(null);
    const valid = d.type === 'pen' ? d.points!.length >= 4 : d.type === 'line' ? Math.hypot(d.points![2], d.points![3]) > 6 : (d.radius ?? 0) > 6;
    if (valid) add(d);
    if (routeOrigin) onRouteDone();
  };

  // ---------- Перетягування з бічної панелі ----------
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/elix');
    const stage = stageRef.current;
    if (!raw || !stage) return;
    stage.setPointersPositions(e.nativeEvent);
    add(fromPlacement(JSON.parse(raw), stage.getRelativePointerPosition() ?? { x: 0, y: 0 }, players, style));
    onPlaced();
  };

  useImperativeHandle(ref, () => ({
    zoomBy: (f) => zoomAt(f),
    fit,
    getImage(pixelRatio) {
      // Тимчасово показуємо всю карту 1:1, робимо знімок і повертаємо поточний вигляд
      const stage = stageRef.current!;
      const prev = { w: stage.width(), h: stage.height(), sc: stage.scaleX(), x: stage.x(), y: stage.y() };
      trRef.current?.visible(false);
      stage.size({ width: BOARD_SIZE, height: BOARD_SIZE });
      stage.scale({ x: 1, y: 1 });
      stage.position({ x: 0, y: 0 });
      const url = stage.toDataURL({ pixelRatio, mimeType: 'image/png' });
      stage.size({ width: prev.w, height: prev.h });
      stage.scale({ x: prev.sc, y: prev.sc });
      stage.position({ x: prev.x, y: prev.y });
      trRef.current?.visible(true);
      stage.batchDraw();
      return url;
    },
  }));

  // Картинку вписуємо в квадрат дошки зі збереженням пропорцій
  const imgBox = useMemo(() => {
    if (!img) return null;
    const r = Math.min(BOARD_SIZE / img.width, BOARD_SIZE / img.height);
    return { w: img.width * r, h: img.height * r, x: (BOARD_SIZE - img.width * r) / 2, y: (BOARD_SIZE - img.height * r) / 2 };
  }, [img]);

  const keepRatio = !!selected && selected.type !== 'line' && selected.type !== 'pen';
  const cursor = panning ? 'grab' : placing || routeOrigin || (tool !== 'select') ? 'crosshair' : 'default';

  return (
    <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-hidden bg-[#06060a]" style={{ cursor }} onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      {size.w > 0 && (
        <Stage
          ref={stageRef}
          width={size.w}
          height={size.h}
          x={view.x}
          y={view.y}
          scaleX={view.scale}
          scaleY={view.scale}
          draggable={panning}
          onDragEnd={(e) => e.target === stageRef.current && setView((v) => ({ ...v, x: e.target.x(), y: e.target.y() }))}
          onWheel={(e) => {
            e.evt.preventDefault();
            const pos = stageRef.current?.getPointerPosition();
            if (pos) zoomAt(e.evt.deltaY < 0 ? 1.12 : 1 / 1.12, pos);
          }}
          onMouseDown={onDown}
          onTouchStart={onDown}
          onMouseMove={onMove}
          onTouchMove={onMove}
          onMouseUp={onUp}
          onTouchEnd={onUp}
          onMouseLeave={onUp}
        >
          <Layer listening={false}>
            <Rect width={BOARD_SIZE} height={BOARD_SIZE} fill="#0e0e14" />
            {imgBox && img ? (
              <KImage image={img} {...imgBox} />
            ) : (
              <>
                {GRID.map((g) => (
                  <Line key={`v${g}`} points={[g, 0, g, BOARD_SIZE]} stroke="#1b1b25" strokeWidth={1} />
                ))}
                {GRID.map((g) => (
                  <Line key={`h${g}`} points={[0, g, BOARD_SIZE, g]} stroke="#1b1b25" strokeWidth={1} />
                ))}
                <Rect width={BOARD_SIZE} height={BOARD_SIZE} stroke="#2a2a38" strokeWidth={2} />
              </>
            )}
          </Layer>
          <Layer>
            {objects.map((o) => (
              <BoardObjectNode key={o.id} obj={o} interactive={tool === 'select' && !panning && !placing} players={players} reg={reg} onPatch={patch} />
            ))}
            {draft && <BoardObjectNode obj={draft} interactive={false} players={players} />}
            <Transformer
              ref={trRef}
              keepRatio={keepRatio}
              enabledAnchors={keepRatio ? ['top-left', 'top-right', 'bottom-left', 'bottom-right'] : undefined}
              borderStroke="#ec4899"
              anchorStroke="#ec4899"
              anchorFill="#18181f"
              anchorSize={9}
              rotateAnchorOffset={26}
              boundBoxFunc={(oldBox, newBox) => (Math.abs(newBox.width) < 8 || Math.abs(newBox.height) < 8 ? oldBox : newBox)}
            />
          </Layer>
        </Stage>
      )}
    </div>
  );
});
