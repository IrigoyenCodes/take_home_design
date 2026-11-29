import { lineKey } from './cart';
import type { Training } from './recommend';
import type { CartLine } from './types';

// Favorites live on the device (no login). Ordering one is two taps from the home screen.

export interface Favorite {
  id: string;
  name: string;
  items: CartLine[];
  timesOrdered: number;
  createdAt: string;
}

/** The one you order the most goes first; ties keep the oldest first. */
export function sortFavorites(favorites: readonly Favorite[]): Favorite[] {
  return [...favorites].sort(
    (a, b) => b.timesOrdered - a.timesOrdered || Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );
}

/** Id of "El que más pides", only when it has actually been ordered more than once. */
export function mostOrderedId(favorites: readonly Favorite[]): string | null {
  const top = sortFavorites(favorites)[0];
  return top && top.timesOrdered > 1 ? top.id : null;
}

const NAME_BY_TRAINING: Record<Training, string> = {
  pierna: 'Post-pierna',
  torso: 'Post-pecho y espalda',
  brazos: 'Post-brazos',
  cardio: 'Post-cardio',
  pre: 'Pre-entreno',
  descanso: 'Día de descanso',
};

export function suggestFavoriteName(training: Training | null | undefined): string {
  return training ? NAME_BY_TRAINING[training] : 'Mi favorito';
}

/** Same lines and quantities, in any order. */
export function sameItems(a: readonly CartLine[], b: readonly CartLine[]): boolean {
  const count = (lines: readonly CartLine[]) => {
    const map = new Map<string, number>();
    for (const l of lines) map.set(lineKey(l), (map.get(lineKey(l)) ?? 0) + l.qty);
    return map;
  };
  const ca = count(a);
  const cb = count(b);
  return ca.size === cb.size && [...ca].every(([key, qty]) => cb.get(key) === qty);
}
