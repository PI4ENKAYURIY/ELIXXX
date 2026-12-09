import { createContext, useContext, type ReactNode } from 'react';
import { useApi } from './api';
import type { MapInfo, Player } from '../types';

// Гравці та карти потрібні майже на всіх сторінках — завантажуємо один раз
interface AppData {
  players: Player[];
  maps: MapInfo[];
  reloadPlayers: () => void;
  reloadMaps: () => void;
  mapName: (id: string | null) => string;
  ready: boolean;
}

const Ctx = createContext<AppData | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const players = useApi<Player[]>('/api/players');
  const maps = useApi<MapInfo[]>('/api/maps');
  const value: AppData = {
    players: players.data ?? [],
    maps: maps.data ?? [],
    reloadPlayers: players.reload,
    reloadMaps: maps.reload,
    mapName: (id) => maps.data?.find((m) => m.id === id)?.name ?? id ?? '—',
    ready: !!players.data && !!maps.data,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAppData = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('AppDataProvider відсутній');
  return v;
};
