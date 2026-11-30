import { describe, expect, it } from 'vitest';
import { artFor, availabilitySections, canRunOut, soldOutCount } from './categories';
import { acai, bowlClaras, flatWhite, licuado, menu } from './test-fixtures';

describe('categories', () => {
  it('only food can run out', () => {
    expect(canRunOut(acai)).toBe(true);
    expect(canRunOut(flatWhite)).toBe(false);
    expect(canRunOut(licuado)).toBe(false);
  });

  it('lists the perishable items of a branch in menu order, sold-out ones in place', () => {
    const [bowls] = availabilitySections(menu, 'roma');
    expect(bowls?.label).toBe('Bowls');
    expect(bowls?.items.map((i) => i.id)).toEqual([16, 17, 18, 19]);
  });

  it('a branch without kitchen has nothing to switch off', () => {
    expect(availabilitySections(menu, 'polanco')).toEqual([]);
  });

  it('counts what ran out at that branch only', () => {
    expect(soldOutCount(menu, 'roma')).toBe(1);
    expect(soldOutCount(menu, 'coyoacan')).toBe(0);
    expect(soldOutCount([{ ...bowlClaras, soldOutAt: ['polanco'] }], 'polanco')).toBe(0);
  });

  it('draws each product with its own art, or its category default', () => {
    expect(artFor({ ...acai, art: 'acai' })).toBe('acai');
    expect(artFor(acai)).toBe('bowl');
    expect(artFor(licuado)).toBe('smoothie');
  });
});
