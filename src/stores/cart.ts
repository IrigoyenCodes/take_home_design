import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addLine, removeLine, replaceLineItem, setLineQty } from '../domain/cart';
import type { CartLine, MenuItem } from '../domain/types';

// The cart is local state (server state lives in TanStack Query). It survives reloads.

interface CartState {
  lines: CartLine[];
  add: (line: CartLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  /** "Cambiar por…" when something ran out. */
  replaceItem: (key: string, item: MenuItem) => void;
  /** Loads a favorite (or any list of lines) to edit it before ordering. */
  load: (lines: CartLine[]) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) => set((state) => ({ lines: addLine(state.lines, line) })),
      setQty: (key, qty) => set((state) => ({ lines: setLineQty(state.lines, key, qty) })),
      remove: (key) => set((state) => ({ lines: removeLine(state.lines, key) })),
      replaceItem: (key, item) =>
        set((state) => ({ lines: replaceLineItem(state.lines, key, item) })),
      load: (lines) => set({ lines: lines.reduce<CartLine[]>(addLine, []) }),
      clear: () => set({ lines: [] }),
    }),
    { name: 'grano-cart', version: 1 },
  ),
);
