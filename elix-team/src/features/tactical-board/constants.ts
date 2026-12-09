import type { BoardObject } from '../../types';

// Віртуальний розмір дошки. Усі координати обʼєктів — у цьому просторі (0..1024),
// тому тактика однаково виглядає при будь-якому масштабі вікна.
export const BOARD_SIZE = 1024;

export type Tool = 'select' | 'pan' | 'pen' | 'line' | 'arrow' | 'dashed' | 'circle' | 'zone' | 'text';

export interface DrawStyle {
  color: string;
  width: number;
  opacity: number;
}

export const DEFAULT_STYLE: DrawStyle = { color: '#ec4899', width: 4, opacity: 1 };

export const COLOR_PRESETS = ['#ec4899', '#8b5cf6', '#22d3ee', '#34d399', '#facc15', '#fb923c', '#ef4444', '#ffffff'];

// Готові емодзі-маркери (власні можна ввести в панелі)
export const EMOJI_PRESETS = ['🎯', '⚠️', '👁️', '🚪', '📍', '❌', '✅', '⭐', '💀', '🔫', '🧱', '⏱️', '🏃', '🛡️', '🔑', '🚩'];

export const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

/** Що саме ставимо на карту при кліку/перетягуванні з панелі */
export type Placement =
  | { type: 'player'; playerId: number }
  | { type: 'grenade'; grenade: string }
  | { type: 'emoji'; text: string };

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Базові властивості нового обʼєкта */
export const baseObject = (type: BoardObject['type'], x: number, y: number, style: DrawStyle): BoardObject => ({
  id: uid(), type, x, y, rotation: 0, scaleX: 1, scaleY: 1, color: style.color, opacity: style.opacity, width: style.width,
});
