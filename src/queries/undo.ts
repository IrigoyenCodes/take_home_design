import { useCallback } from 'react';
import { create } from 'zustand';
import type { LocationId, OrderStatus } from '../domain/types';
import { useSetSoldOut } from './menu';
import { useSetOrderStatus } from './orders';

// Undo without confirmation modals: every barra action commits right away and is recorded
// here. Undo = send the inverse PATCH. The same stack feeds the toast, ⌘Z and "Recuperar último".

export type UndoAction =
  | { kind: 'status'; orderId: number; from: OrderStatus; to: OrderStatus; label: string }
  | {
      kind: 'soldOut';
      menuId: number;
      locationId: LocationId;
      from: boolean;
      to: boolean;
      label: string;
    };

export const UNDO_LIMIT = 5;

export function pushUndo(stack: readonly UndoAction[], action: UndoAction): UndoAction[] {
  return [...stack, action].slice(-UNDO_LIMIT);
}

interface UndoState {
  stack: UndoAction[];
  push: (action: UndoAction) => void;
  pop: () => UndoAction | undefined;
  clear: () => void;
}

export const useUndoStore = create<UndoState>()((set, get) => ({
  stack: [],
  push: (action) => set((state) => ({ stack: pushUndo(state.stack, action) })),
  pop: () => {
    const { stack } = get();
    const last = stack.at(-1);
    if (last) set({ stack: stack.slice(0, -1) });
    return last;
  },
  clear: () => set({ stack: [] }),
}));

/** Reverts the most recent recorded action, repeatable in reverse order. */
export function useUndo() {
  const { setStatus } = useSetOrderStatus();
  const { setSoldOut } = useSetSoldOut();
  const last = useUndoStore((state) => state.stack.at(-1));

  const undoLast = useCallback(() => {
    const action = useUndoStore.getState().pop();
    if (!action) return undefined;
    if (action.kind === 'status') setStatus(action.orderId, action.from);
    else setSoldOut(action.menuId, action.locationId, action.from);
    return action;
  }, [setStatus, setSoldOut]);

  return { last, canUndo: last !== undefined, undoLast };
}
