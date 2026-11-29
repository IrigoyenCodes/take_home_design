import { useCallback } from 'react';
import { create } from 'zustand';
import type { LocationId, OrderStatus } from '../domain/types';
import { useSetSoldOut } from './menu';
import { useSetOrderStatus } from './orders';

// Undo without confirmation modals: every barra action commits right away and is recorded
// here. Undo = send the inverse PATCH. The same stack feeds the toast, ⌘Z and "Recuperar último".

/** `label` confirms the action ("#102 pasó a Preparando"); `undoneLabel` confirms its undo. */
interface Labels {
  label: string;
  undoneLabel: string;
}

export type UndoAction =
  | ({ kind: 'status'; orderId: number; from: OrderStatus; to: OrderStatus } & Labels)
  | ({
      kind: 'soldOut';
      menuId: number;
      locationId: LocationId;
      from: boolean;
      to: boolean;
    } & Labels);

export const UNDO_LIMIT = 5;

export function pushUndo(stack: readonly UndoAction[], action: UndoAction): UndoAction[] {
  return [...stack, action].slice(-UNDO_LIMIT);
}

interface UndoState {
  stack: UndoAction[];
  push: (action: UndoAction) => void;
  pop: () => UndoAction | undefined;
  /** Takes one specific action out (the toast's "Deshacer"). False if it was already undone. */
  remove: (action: UndoAction) => boolean;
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
  remove: (action) => {
    const { stack } = get();
    if (!stack.includes(action)) return false;
    set({ stack: stack.filter((a) => a !== action) });
    return true;
  },
  clear: () => set({ stack: [] }),
}));

/**
 * Reverts recorded actions: `undoLast` for ⌘Z and "Recuperar último" (repeatable in reverse
 * order), `undo(action)` for the toast of that action. Undoing is never recorded itself.
 */
export function useUndo() {
  const { setStatus } = useSetOrderStatus();
  const { setSoldOut } = useSetSoldOut();
  const last = useUndoStore((state) => state.stack.at(-1));

  // If the inverse request fails, the original action still stands: it goes back on the stack.
  const revert = useCallback(
    (action: UndoAction, onError?: (action: UndoAction) => void) => {
      const options = {
        onError: () => {
          useUndoStore.getState().push(action);
          onError?.(action);
        },
      };
      if (action.kind === 'status') setStatus(action.orderId, action.from, options);
      else setSoldOut(action.menuId, action.locationId, action.from, options);
    },
    [setStatus, setSoldOut],
  );

  const undoLast = useCallback(
    (onError?: (action: UndoAction) => void) => {
      const action = useUndoStore.getState().pop();
      if (action) revert(action, onError);
      return action;
    },
    [revert],
  );

  const undo = useCallback(
    (action: UndoAction, onError?: (action: UndoAction) => void) => {
      if (!useUndoStore.getState().remove(action)) return false;
      revert(action, onError);
      return true;
    },
    [revert],
  );

  return { last, canUndo: last !== undefined, undoLast, undo };
}
