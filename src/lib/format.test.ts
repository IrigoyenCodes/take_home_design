import { describe, expect, it } from 'vitest';
import { formatDistance, formatGrams, formatKcal, formatMoney, formatTimer } from './format';

describe('format', () => {
  it('formats pesos without decimals', () => {
    expect(formatMoney(62)).toBe('$62');
    expect(formatMoney(1205)).toBe('$1,205');
  });

  it('formats grams and kcal as whole numbers', () => {
    expect(formatGrams(25.6)).toBe('26 g');
    expect(formatKcal(199.6)).toBe('200 kcal');
  });

  it('formats timers as mm:ss and adds hours when needed', () => {
    expect(formatTimer(372_000)).toBe('06:12');
    expect(formatTimer(-5)).toBe('00:00');
    expect(formatTimer(3_723_000)).toBe('1:02:03');
  });

  it('formats distances in meters under a kilometer', () => {
    expect(formatDistance(0.648)).toBe('650 m');
    expect(formatDistance(3.24)).toBe('3.2 km');
  });
});
