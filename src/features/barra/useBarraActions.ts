import { useCallback, useEffect, useRef } from 'react';
import { next, prev, STATUS_LABEL } from '../../domain/status';
import type { LocationId, MenuItem, Order, OrderStatus } from '../../domain/types';
import { useSetSoldOut } from '../../queries/menu';
import { useSetOrderStatus } from '../../queries/orders';
import { useUndo, useUndoStore } from '../../queries/undo';
import type { UndoAction } from '../../queries/undo';
import { dismissToast, toast } from '../../ui/toast';
import { requestFocusAfterMove } from './focusAfterMove';

/**
 * A second tap this soon after a move is ignored: in a single column the next ticket slides
 * up under the finger, and a double tap would start an order nobody looked at.
 */
const DOUBLE_TAP_MS = 300;

/** The toast shown for each action, so undoing from ⌘Z also clears its toast. */
const toastOf = new WeakMap<UndoAction, number>();

const OFFLINE_HINT = 'Revisa la conexión.';

/**
 * Every barra action commits right away (optimistic), is recorded for undo and confirmed by
 * a toast with "Deshacer". No confirmation modals anywhere.
 */
export function useBarraActions(locationId: LocationId) {
  const { setStatus } = useSetOrderStatus();
  const { setSoldOut } = useSetSoldOut();
  const { undo, undoLast, last, canUndo } = useUndo();
  const lastMoveAt = useRef(0);

  const onUndoFailed = useCallback(() => {
    toast(`No pudimos deshacerlo. ${OFFLINE_HINT}`, { tone: 'error' });
  }, []);

  const confirmUndone = useCallback((action: UndoAction) => {
    const shown = toastOf.get(action);
    if (shown !== undefined) dismissToast(shown);
    toast(action.undoneLabel);
  }, []);

  const undoAction = useCallback(
    (action: UndoAction) => {
      if (undo(action, onUndoFailed)) confirmUndone(action);
    },
    [undo, onUndoFailed, confirmUndone],
  );

  const undoLastAction = useCallback(() => {
    const action = undoLast(onUndoFailed);
    if (action) confirmUndone(action);
    return action;
  }, [undoLast, onUndoFailed, confirmUndone]);

  /** Records the action and shows its toast; returns a handler for when the request fails. */
  const record = useCallback(
    (action: UndoAction) => {
      useUndoStore.getState().push(action);
      const id = toast(action.label, {
        action: { label: 'Deshacer', onAction: () => undoAction(action) },
      });
      toastOf.set(action, id);
      return (message: string) => {
        useUndoStore.getState().remove(action);
        dismissToast(id);
        toast(`${message} ${OFFLINE_HINT}`, { tone: 'error' });
      };
    },
    [undoAction],
  );

  const move = useCallback(
    (order: Order, to: OrderStatus, verb: 'pasó a' | 'regresó a') => {
      const now = Date.now();
      if (now - lastMoveAt.current < DOUBLE_TAP_MS) return;
      lastMoveAt.current = now;

      const fail = record({
        kind: 'status',
        orderId: order.id,
        from: order.status,
        to,
        label: `#${order.id} ${verb} ${STATUS_LABEL[to]}`,
        undoneLabel: `#${order.id} volvió a ${STATUS_LABEL[order.status]}`,
      });
      const hadFocus = document.activeElement?.closest(`#order-${order.id}`) !== null;
      setStatus(order.id, to, { onError: () => fail(`No pudimos mover el #${order.id}.`) });
      if (hadFocus) requestFocusAfterMove(order.id, to);
    },
    [record, setStatus],
  );

  const advance = useCallback(
    (order: Order) => {
      const to = next(order.status);
      if (to) move(order, to, 'pasó a');
    },
    [move],
  );

  const revert = useCallback(
    (order: Order) => {
      const to = prev(order.status);
      if (to) move(order, to, 'regresó a');
    },
    [move],
  );

  const setItemSoldOut = useCallback(
    (item: MenuItem, soldOut: boolean) => {
      const fail = record({
        kind: 'soldOut',
        menuId: item.id,
        locationId,
        from: !soldOut,
        to: soldOut,
        label: soldOut ? `${item.name} agotado` : `${item.name} disponible otra vez`,
        undoneLabel: soldOut ? `${item.name} disponible otra vez` : `${item.name} agotado`,
      });
      setSoldOut(item.id, locationId, soldOut, {
        onError: () => fail(`No pudimos cambiar ${item.name}.`),
      });
    },
    [record, setSoldOut, locationId],
  );

  return { advance, revert, setItemSoldOut, undoLast: undoLastAction, last, canUndo };
}

/** ⌘Z / Ctrl+Z anywhere on the barra (outside text fields) undoes the last action. */
export function useUndoShortcut(undoLast: () => unknown) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'z' || event.shiftKey || event.altKey) return;
      if (!(event.metaKey || event.ctrlKey)) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, [contenteditable="true"]')) return;
      event.preventDefault();
      undoLast();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoLast]);
}
