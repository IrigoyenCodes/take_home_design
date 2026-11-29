import { describe, expect, it } from 'vitest';
import { mostOrderedId, sameItems, sortFavorites, suggestFavoriteName } from './favorites';
import type { Favorite } from './favorites';
import { line } from './test-fixtures';

const fav = (id: string, timesOrdered: number, createdAt: string): Favorite => ({
  id,
  name: id,
  items: [line(1)],
  timesOrdered,
  createdAt,
});

describe('favorites', () => {
  it('puts the most ordered first, then the oldest', () => {
    const sorted = sortFavorites([
      fav('b', 2, '2026-11-02T00:00:00Z'),
      fav('a', 6, '2026-11-03T00:00:00Z'),
      fav('c', 2, '2026-11-01T00:00:00Z'),
    ]);
    expect(sorted.map((f) => f.id)).toEqual(['a', 'c', 'b']);
  });

  it('only badges "El que más pides" once it has been ordered more than once', () => {
    expect(mostOrderedId([fav('a', 1, '2026-11-01T00:00:00Z')])).toBeNull();
    expect(mostOrderedId([fav('a', 3, '2026-11-01T00:00:00Z')])).toBe('a');
  });

  it('suggests a name from today’s training', () => {
    expect(suggestFavoriteName('pierna')).toBe('Post-pierna');
    expect(suggestFavoriteName(null)).toBe('Mi favorito');
  });

  it('compares orders regardless of line order, but not of quantity or extras', () => {
    expect(sameItems([line(1), line(17)], [line(17), line(1)])).toBe(true);
    expect(sameItems([line(1, 2)], [line(1, 1)])).toBe(false);
    expect(sameItems([line(1, 1, ['scoop'])], [line(1)])).toBe(false);
  });
});
