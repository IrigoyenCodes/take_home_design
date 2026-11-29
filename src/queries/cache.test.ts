import { describe, expect, it } from 'vitest';
import { menu, order } from '../domain/test-fixtures';
import { findOrder, patchOrders, setSoldOutInMenu } from './cache';

describe('optimistic cache transforms', () => {
  const list = [order({ id: 101, status: 'recibido' }), order({ id: 102, status: 'preparando' })];

  it('patches only the affected order in a list', () => {
    const next = patchOrders(list, 101, { status: 'preparando' }) as typeof list;
    expect(next[0]?.status).toBe('preparando');
    expect(next[1]).toBe(list[1]); // untouched object, same reference
  });

  it('patches a single-order cache and ignores other ids', () => {
    const single = order({ id: 104 });
    expect(patchOrders(single, 104, { status: 'listo' })).toMatchObject({ status: 'listo' });
    expect(patchOrders(single, 999, { status: 'listo' })).toBe(single);
    expect(patchOrders(undefined, 104, { status: 'listo' })).toBeUndefined();
  });

  it('finds an order across list and detail caches', () => {
    const caches = [
      [['orders', 'detail', 104], order({ id: 104 })],
      [['orders', 'list', 'roma'], list],
    ] as const;
    expect(findOrder(caches, 102)?.status).toBe('preparando');
    expect(findOrder(caches, 404)).toBeUndefined();
  });

  it('marks one item sold out at one branch only', () => {
    const next = setSoldOutInMenu(menu, 17, 'roma', true);
    expect(next?.find((m) => m.id === 17)?.soldOutAt).toEqual(['roma']);
    expect(next?.find((m) => m.id === 1)).toBe(menu.find((m) => m.id === 1));
  });
});
