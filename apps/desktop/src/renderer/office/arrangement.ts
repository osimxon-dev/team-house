// The office layout the user chose, kept in localStorage. Anything unknown in the stored value falls back to the default.
import { DEFAULT_ARRANGEMENT, type OfficeArrangement } from '@teamhouse/world';

const STORAGE_KEY = 'teamhouse.officeArrangement';
export const CHOICES = {
  desks: ['staggered', 'aligned'],
  rooms: ['balanced', 'kitchen', 'lounge'],
  coffee: ['left', 'center'],
} as const;
export type Choice = keyof typeof CHOICES;

function movesFrom(value: unknown): NonNullable<OfficeArrangement['moved']> {
  if (typeof value !== 'object' || value === null) return {};
  const ok = Object.entries(value).filter(
    ([key, at]) =>
      /^(desk\d{1,2}|coffee|fridge|table|tv|radio|sofa|plant|shelf)$/.test(key) &&
      Array.isArray(at) &&
      at.length === 2 &&
      at.every(Number.isSafeInteger),
  );
  return Object.fromEntries(ok) as NonNullable<OfficeArrangement['moved']>;
}

const awayFrom = (value: unknown): number[] =>
  Array.isArray(value) ? [...new Set(value.filter((n) => Number.isSafeInteger(n) && n >= 0 && n < 100))] : [];

export function arrangementFrom(value: unknown): OfficeArrangement {
  const v = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  return {
    desks: CHOICES.desks.find((c) => c === v['desks']) ?? DEFAULT_ARRANGEMENT.desks,
    rooms: CHOICES.rooms.find((c) => c === v['rooms']) ?? DEFAULT_ARRANGEMENT.rooms,
    coffee: CHOICES.coffee.find((c) => c === v['coffee']) ?? DEFAULT_ARRANGEMENT.coffee,
    moved: movesFrom(v['moved']),
    away: awayFrom(v['away']),
  };
}

export function loadArrangement(): OfficeArrangement {
  try {
    return arrangementFrom(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return DEFAULT_ARRANGEMENT; // unavailable storage or a broken value
  }
}

export function saveArrangement(value: OfficeArrangement): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
