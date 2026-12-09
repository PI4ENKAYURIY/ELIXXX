import { memo } from 'react';
import { Arrow, Circle, Group, Line, Text } from 'react-konva';
import type Konva from 'konva';
import { grenadeInfo } from '../../config/categories';
import type { BoardObject, Player } from '../../types';
import { EMOJI_FONT } from './constants';

interface Props {
  obj: BoardObject;
  interactive: boolean;
  players: Player[];
  reg?: (id: string, node: Konva.Node | null) => void;
  onPatch?: (id: string, patch: Partial<BoardObject>) => void;
}

/** Малює один обʼєкт дошки. Один компонент на всі типи — легко додати новий тип (case нижче). */
export const BoardObjectNode = memo(function BoardObjectNode({ obj, interactive, players, reg, onPatch }: Props) {
  // Спільні властивості: позиція, поворот, масштаб, перетягування
  const common = {
    id: obj.id,
    x: obj.x,
    y: obj.y,
    rotation: obj.rotation,
    scaleX: obj.scaleX,
    scaleY: obj.scaleY,
    opacity: obj.opacity,
    draggable: interactive,
    listening: interactive,
    ref: (n: Konva.Node | null) => reg?.(obj.id, n),
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => onPatch?.(obj.id, { x: e.target.x(), y: e.target.y() }),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
      const n = e.target;
      onPatch?.(obj.id, { x: n.x(), y: n.y(), rotation: n.rotation(), scaleX: n.scaleX(), scaleY: n.scaleY() });
    },
  };

  switch (obj.type) {
    case 'pen':
    case 'line': {
      const stroke = {
        points: obj.points ?? [],
        stroke: obj.color,
        strokeWidth: obj.width,
        dash: obj.dash ? [obj.width * 2.5, obj.width * 2] : undefined,
        lineCap: 'round' as const,
        lineJoin: 'round' as const,
        hitStrokeWidth: Math.max(obj.width, 18), // зручніше клікати по тонких лініях
        strokeScaleEnabled: false, // товщина лінії не змінюється при масштабуванні
      };
      return obj.arrow ? (
        <Arrow {...common} {...stroke} fill={obj.color} pointerLength={obj.width * 2.5 + 8} pointerWidth={obj.width * 2.5 + 6} />
      ) : (
        <Line {...common} {...stroke} tension={obj.type === 'pen' ? 0.4 : 0} />
      );
    }

    case 'circle':
      return (
        <Circle {...common} radius={obj.radius ?? 20} stroke={obj.color} strokeWidth={obj.width} fill={obj.filled ? `${obj.color}55` : undefined}
          dash={obj.dash ? [obj.width * 2.5, obj.width * 2] : undefined} hitStrokeWidth={Math.max(obj.width, 18)} strokeScaleEnabled={false} />
      );

    case 'text':
      return (
        <Text {...common} text={obj.text || ' '} fontSize={obj.fontSize ?? 26} fill={obj.color} fontStyle="bold"
          shadowColor="#000" shadowBlur={5} shadowOpacity={0.9} />
      );

    case 'emoji': {
      const fs = obj.fontSize ?? 36;
      // Центруємо емодзі відносно точки (x, y)
      return <Text {...common} text={obj.text} fontSize={fs} fontFamily={EMOJI_FONT} width={fs * 3} align="center" offsetX={fs * 1.5} offsetY={fs / 2} />;
    }

    case 'player': {
      const p = players.find((x) => x.id === obj.playerId);
      const color = p?.color ?? obj.color;
      const label = p?.nickname ?? obj.label ?? '?';
      return (
        <Group {...common}>
          <Circle radius={16} fill={color} stroke="#ffffff" strokeWidth={2.5} shadowColor="#000" shadowBlur={8} shadowOpacity={0.7} />
          <Text text={label.slice(0, 1).toUpperCase()} fontSize={16} fontStyle="bold" fill="#fff" width={32} height={32} offsetX={16} offsetY={16} align="center" verticalAlign="middle" />
          <Text text={label} fontSize={13} fontStyle="bold" fill="#fff" width={140} offsetX={70} y={21} align="center" shadowColor="#000" shadowBlur={4} shadowOpacity={1} />
        </Group>
      );
    }

    case 'grenade': {
      const g = grenadeInfo(obj.kind ?? 'smoke');
      return (
        <Group {...common}>
          <Circle radius={15} fill="#0b0b0f" stroke={g.color} strokeWidth={3} shadowColor={g.color} shadowBlur={10} shadowOpacity={0.6} />
          <Text text={g.emoji} fontSize={17} fontFamily={EMOJI_FONT} width={32} height={32} offsetX={16} offsetY={16} align="center" verticalAlign="middle" />
        </Group>
      );
    }
  }
});
