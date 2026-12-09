// Початковий склад команди. Використовується ТІЛЬКИ при першому запуску (порожня база).
// Далі склад редагується на сторінці Roster прямо в інтерфейсі.
export interface RosterSeed {
  name: string; // ім'я / нікнейм у команді
  nickname: string; // ігровий нік
  role: string;
  color: string; // колір маркера на тактичній дошці
}

export const DEFAULT_ROSTER: RosterSeed[] = [
  { name: 'Будя', nickname: 'FaNtik', role: 'IGL', color: '#ec4899' },
  { name: 'Юркас', nickname: 'блюмерзет', role: 'Rifler', color: '#8b5cf6' },
  { name: 'Карба', nickname: 'Til1puz1k88', role: 'AWPer', color: '#22d3ee' },
  { name: 'Петя', nickname: 'kitagawa', role: 'Support', color: '#f59e0b' },
  { name: 'Денчік', nickname: '*', role: 'Lurker', color: '#34d399' },
];

// Підказки ролей у формі редагування гравця
export const ROLE_SUGGESTIONS = ['IGL', 'Entry', 'Rifler', 'AWPer', 'Support', 'Lurker', 'Coach'];
