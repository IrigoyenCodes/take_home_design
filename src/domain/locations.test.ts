import { describe, expect, it } from 'vitest';
import { canOrderAt, menuAt, sortByDistance, withSoldOut } from './locations';
import { acai, flatWhite, menu } from './test-fixtures';
import type { Location } from './types';

describe('locations', () => {
  it('knows what each branch can sell right now', () => {
    expect(canOrderAt(acai, 'roma')).toBe(false); // sold out
    expect(canOrderAt(acai, 'coyoacan')).toBe(true);
    expect(canOrderAt(acai, 'polanco')).toBe(false); // no kitchen
    expect(canOrderAt(flatWhite, 'polanco')).toBe(true);
  });

  it('keeps sold-out items in the branch menu but drops what it never sells', () => {
    const polanco = menuAt(menu, 'polanco').map((m) => m.category);
    expect(polanco).not.toContain('bowls');
    expect(menuAt(menu, 'roma')).toContain(acai);
  });

  it('toggles a branch in soldOutAt without duplicates', () => {
    expect(withSoldOut(['roma'], 'roma', true)).toEqual(['roma']);
    expect(withSoldOut(['roma', 'coyoacan'], 'roma', false)).toEqual(['coyoacan']);
  });

  it('sorts branches by distance', () => {
    const branches: Location[] = [
      {
        id: 'polanco',
        name: 'Polanco Express',
        address: '',
        closes: '19:00',
        lat: 19.4322,
        lng: -99.1979,
      },
      { id: 'roma', name: 'Roma Norte', address: '', closes: '21:00', lat: 19.4185, lng: -99.1623 },
    ];
    const sorted = sortByDistance(branches, { lat: 19.4178, lng: -99.1655 });
    expect(sorted.map((b) => b.id)).toEqual(['roma', 'polanco']);
    expect(sorted[0]?.distanceKm).toBeLessThan(1);
  });
});
