import { describe, expect, it } from 'vitest';
import {
  allDay,
  ordersAhead,
  queueColumns,
  queuedByLocation,
  soldOutInOrder,
  sortColumn,
} from './queue';
import { menuById, order } from './test-fixtures';

const orders = [
  order({
    id: 102,
    status: 'recibido',
    createdAt: '2026-11-24T09:14:00Z',
    items: [{ menuId: 1, qty: 1, notes: '', extras: ['scoop'] }],
  }),
  order({
    id: 107,
    status: 'recibido',
    createdAt: '2026-11-24T09:01:00Z',
    items: [{ menuId: 1, qty: 2, notes: '' }],
  }),
  order({
    id: 105,
    status: 'preparando',
    createdAt: '2026-11-24T09:09:00Z',
    items: [{ menuId: 17, qty: 1, notes: '' }],
  }),
  order({
    id: 103,
    status: 'listo',
    createdAt: '2026-11-24T09:05:00Z',
    statusChangedAt: '2026-11-24T09:12:00Z',
    items: [{ menuId: 17, qty: 5, notes: '' }],
  }),
  order({
    id: 108,
    status: 'listo',
    createdAt: '2026-11-24T09:06:00Z',
    statusChangedAt: '2026-11-24T09:09:00Z',
  }),
  order({ id: 109, status: 'recibido', locationId: 'coyoacan', createdAt: '2026-11-24T09:00:00Z' }),
];

describe('queue', () => {
  it('puts the oldest order on top', () => {
    expect(sortColumn(orders, 'recibido').map((o) => o.id)).toEqual([109, 107, 102]);
  });

  it('orders "listo" by who has been waiting the longest', () => {
    expect(queueColumns(orders).listo.map((o) => o.id)).toEqual([108, 103]);
  });

  it('sums what is still to prepare for the All day strip, scoops included', () => {
    const strip = allDay(orders, menuById);
    expect(strip).toEqual([
      { menuId: 1, name: 'Flat white', qty: 3, scoops: 1 },
      { menuId: 17, name: 'Overnight oats de proteína', qty: 1, scoops: 0 },
    ]);
  });

  it('counts pending orders placed earlier at the same branch', () => {
    const mine = orders.find((o) => o.id === 102);
    if (!mine) throw new Error('fixture');
    expect(ordersAhead(orders, mine)).toBe(2); // 107 and 105; 109 is another branch
    expect(ordersAhead(orders, { ...mine, status: 'listo' })).toBe(0);
  });

  it('marks items that ran out at the order branch, only while it is pending', () => {
    const withAcai = order({
      id: 120,
      items: [
        { menuId: 19, qty: 1, notes: '' },
        { menuId: 1, qty: 1, notes: '' },
      ],
    });
    expect([...soldOutInOrder(withAcai, menuById)]).toEqual([19]);
    expect(soldOutInOrder({ ...withAcai, locationId: 'coyoacan' }, menuById).size).toBe(0);
    expect(soldOutInOrder({ ...withAcai, status: 'listo' }, menuById).size).toBe(0);
  });

  it('counts what is still in the queue at each branch', () => {
    expect(queuedByLocation(orders)).toEqual({ roma: 5, coyoacan: 1 });
    expect(queuedByLocation([{ ...orders[0]!, status: 'entregado' }])).toEqual({});
  });
});
