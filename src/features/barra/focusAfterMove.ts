import type { OrderStatus } from '../../domain/types';

// After a move the ticket re-mounts in its new column and the focused button is gone. The new
// copy takes focus itself when it mounts (no timing guesses). Focus goes to the ticket, not its
// button: pressing Enter twice must not advance the same order twice.

let pending: { id: number; column: OrderStatus } | null = null;

/** Tabbed layout: the ticket left the visible column, so the open panel gets focus instead. */
const FALLBACK_MS = 400;

export function requestFocusAfterMove(id: number, column: OrderStatus) {
  pending = { id, column };
  window.setTimeout(() => {
    if (pending?.id !== id || pending.column !== column) return;
    pending = null;
    document.querySelector<HTMLElement>('[role="tabpanel"][data-state="active"]')?.focus();
  }, FALLBACK_MS);
}

/** Called by a ticket when it mounts: true if it should take focus. */
export function takeFocusRequest(id: number, column: OrderStatus): boolean {
  if (pending?.id !== id || pending.column !== column) return false;
  pending = null;
  return true;
}
