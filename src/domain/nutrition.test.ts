import { describe, expect, it } from 'vitest';
import { linePrice, lineNutrition, sumNutrition, unitNutrition, ZERO_NUTRITION } from './nutrition';
import { extrasById, flatWhite } from './test-fixtures';

describe('nutrition', () => {
  it('adds the scoop to one unit', () => {
    const n = unitNutrition(flatWhite, ['scoop'], extrasById);
    expect(n.protein).toBe(26);
    expect(n.kcal).toBe(200);
    expect(n.sugar).toBe(9);
  });

  it('multiplies by quantity, price included', () => {
    const line = { qty: 2, extras: ['scoop' as const] };
    expect(lineNutrition(flatWhite, line, extrasById).protein).toBe(52);
    expect(linePrice(flatWhite, line, extrasById)).toBe(164);
  });

  it('ignores extras that no longer exist', () => {
    expect(unitNutrition(flatWhite, ['scoop'], new Map()).protein).toBe(6);
  });

  it('sums an empty list to zero', () => {
    expect(sumNutrition([])).toEqual(ZERO_NUTRITION);
  });
});
