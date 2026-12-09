// Початковий список карт (при першому запуску). Нові карти можна додавати тут
// або через інтерфейс (Tactical Board -> Карти). id = ім'я файлу в public/maps/<id>.png
export interface MapSeed {
  id: string;
  name: string;
}

export const DEFAULT_MAPS: MapSeed[] = [
  { id: 'mirage', name: 'Mirage' },
  { id: 'dust2', name: 'Dust 2' },
  { id: 'inferno', name: 'Inferno' },
  { id: 'ancient', name: 'Ancient' },
  { id: 'anubis', name: 'Anubis' },
  { id: 'nuke', name: 'Nuke' },
  { id: 'train', name: 'Train' },
  { id: 'overpass', name: 'Overpass' },
];
