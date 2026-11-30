import { create } from 'zustand';
import { announce } from './announce';

// Toasts confirm an action that already happened and offer to take it back. They never ask
// for permission first (no confirmation modals in the barra).

export interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'error';
  action?: { label: string; onAction: () => void };
}

/** Long enough to reach "Deshacer" with a wet hand; ⌘Z keeps working after it is gone. */
export const TOAST_MS = 6000;
/** One at a time: older actions stay undoable with ⌘Z and "Recuperar último". */
const MAX_VISIBLE = 1;

interface ToastState {
  toasts: Toast[];
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToasts = create<ToastState>()((set) => ({
  toasts: [],
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/**
 * Shows a toast and returns its id. Info toasts are read by the global live region; error
 * toasts render with role="alert" themselves, so they are not announced twice.
 */
export function toast(message: string, options: Omit<Partial<Toast>, 'id' | 'message'> = {}) {
  const id = nextId++;
  const entry: Toast = { id, message, tone: options.tone ?? 'info', action: options.action };
  useToasts.setState((state) => ({ toasts: [...state.toasts, entry].slice(-MAX_VISIBLE) }));
  if (entry.tone === 'info') announce(message);
  return id;
}

export const dismissToast = (id: number) => useToasts.getState().dismiss(id);

/** When the context they belong to is gone (an order was sent, the cart they could undo is empty). */
export const clearToasts = () => useToasts.setState({ toasts: [] });
