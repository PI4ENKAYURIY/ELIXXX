// Типи даних (відповідають JSON з API; поля з бази лишаються в snake_case)
export interface Player {
  id: number;
  name: string;
  nickname: string;
  role: string;
  color: string;
  avatar: string | null;
  sort_order: number;
}

export interface MapInfo {
  id: string;
  name: string;
  image: string | null;
  sort_order: number;
}

export interface BoardObject {
  id: string;
  type: 'pen' | 'line' | 'circle' | 'text' | 'emoji' | 'player' | 'grenade';
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  color: string;
  opacity: number;
  width: number;
  points?: number[]; // pen / line (відносно x, y)
  dash?: boolean;
  arrow?: boolean;
  radius?: number; // circle
  filled?: boolean; // circle -> зона
  text?: string; // text / emoji
  fontSize?: number;
  playerId?: number;
  label?: string;
  kind?: string; // тип гранати
}

export interface BoardData {
  version: 1;
  objects: BoardObject[];
}

export interface TacticListItem {
  id: number;
  title: string;
  map_id: string;
  side: 'T' | 'CT';
  category: string;
  description: string;
  preview: string | null;
  photos: string[];
  created_at: string;
  updated_at: string;
}

export interface Tactic extends TacticListItem {
  board: BoardData;
  instructions: Record<string, string>; // playerId -> текст
}

export interface Lineup {
  id: number;
  map_id: string;
  grenade: string;
  title: string;
  position: string;
  description: string;
  video: string;
  video_name: string;
  created_at: string;
}

export type Attendance = 'yes' | 'no' | 'maybe';

export interface Training {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // хвилини
  map_id: string | null;
  description: string;
  plan: string;
  attendance: Record<string, Attendance>;
}

export interface ScheduleSlot {
  id?: number;
  weekday: number; // 1 = Пн ... 7 = Нд
  time: string;
  duration: number;
}

export interface Stats {
  tactics: number;
  lineups: number;
  trainings: number;
}
