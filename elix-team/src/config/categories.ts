// Категорії тактик. Щоб додати нову — просто допишіть рядок у масив.
export const TACTIC_CATEGORIES = [
  { id: 'executes', label: 'Executes' },
  { id: 'defaults', label: 'Defaults' },
  { id: 'retakes', label: 'Retakes' },
  { id: 'anti-eco', label: 'Anti-eco' },
  { id: 'pistols', label: 'Pistols' },
  { id: 'other', label: 'Other' },
] as const;

export const SIDES = [
  { id: 'T', label: 'T' },
  { id: 'CT', label: 'CT' },
] as const;

// Типи гранат: використовуються на дошці та в базі розкидок
export const GRENADES = [
  { id: 'smoke', label: 'Smoke', emoji: '💨', color: '#9ca3af' },
  { id: 'flash', label: 'Flashbang', emoji: '⚡', color: '#facc15' },
  { id: 'molotov', label: 'Molotov', emoji: '🔥', color: '#fb923c' },
  { id: 'he', label: 'HE Grenade', emoji: '💣', color: '#ef4444' },
] as const;

export const categoryLabel = (id: string) => TACTIC_CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const grenadeInfo = (id: string) => GRENADES.find((g) => g.id === id) ?? GRENADES[0];
