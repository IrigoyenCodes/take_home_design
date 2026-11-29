import { describe, expect, it } from 'vitest';
import { pushUndo, UNDO_LIMIT, useUndoStore } from './undo';
import type { UndoAction } from './undo';

const status = (orderId: number): UndoAction => ({
  kind: 'status',
  orderId,
  from: 'recibido',
  to: 'preparando',
  label: `#${orderId} pasó a Preparando`,
  undoneLabel: `#${orderId} volvió a Recibido`,
});

describe('undo stack', () => {
  it('keeps only the last five actions', () => {
    const stack = [1, 2, 3, 4, 5, 6].reduce<UndoAction[]>((s, id) => pushUndo(s, status(id)), []);
    expect(stack).toHaveLength(UNDO_LIMIT);
    expect(stack[0]).toMatchObject({ orderId: 2 });
  });

  it('pops in reverse order, so "Recuperar último" can be repeated', () => {
    const { push, pop } = useUndoStore.getState();
    push(status(101));
    push(status(102));
    expect(pop()).toMatchObject({ orderId: 102 });
    expect(pop()).toMatchObject({ orderId: 101 });
    expect(pop()).toBeUndefined();
  });

  it('the toast undoes its own action once, even if others came after it', () => {
    const { push, remove, clear } = useUndoStore.getState();
    clear();
    const first = status(101);
    push(first);
    push(status(102));
    expect(remove(first)).toBe(true);
    expect(remove(first)).toBe(false);
    expect(useUndoStore.getState().stack).toMatchObject([{ orderId: 102 }]);
  });
});
