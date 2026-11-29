import { describe, expect, it } from 'vitest';
import { shiftOrdersToNow } from './seed-lib.mjs';

const NOW = Date.parse('2026-11-29T18:00:00.000Z');

const db = {
  menu: [],
  orders: [
    { id: 1, createdAt: '2026-11-24T09:01:00Z' },
    { id: 2, createdAt: '2026-11-24T09:15:00Z' },
    { id: 3, createdAt: '2026-11-24T09:05:00Z', statusChangedAt: '2026-11-24T09:10:00Z' },
  ],
};

describe('shiftOrdersToNow', () => {
  const shifted = shiftOrdersToNow(db, NOW);
  const at = (id) => shifted.orders.find((order) => order.id === id);

  it('places the newest order one minute before now', () => {
    expect(Date.parse(at(2).createdAt)).toBe(NOW - 60_000);
  });

  it('keeps the gaps between orders', () => {
    expect(Date.parse(at(2).createdAt) - Date.parse(at(1).createdAt)).toBe(14 * 60_000);
  });

  it('shifts statusChangedAt by the same amount', () => {
    expect(Date.parse(at(3).statusChangedAt) - Date.parse(at(3).createdAt)).toBe(5 * 60_000);
  });

  it('does not mutate the seed', () => {
    expect(db.orders[1].createdAt).toBe('2026-11-24T09:15:00Z');
  });
});
