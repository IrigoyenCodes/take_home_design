import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MenuSort } from '../domain/menu';

// How the customer likes to see the menu. Remembered on the device.

interface MenuPrefsState {
  sort: MenuSort;
  onlyHighProtein: boolean;
  setSort: (sort: MenuSort) => void;
  setOnlyHighProtein: (on: boolean) => void;
}

export const useMenuPrefs = create<MenuPrefsState>()(
  persist(
    (set) => ({
      sort: 'categoria',
      onlyHighProtein: false,
      setSort: (sort) => set({ sort }),
      setOnlyHighProtein: (onlyHighProtein) => set({ onlyHighProtein }),
    }),
    { name: 'grano-menu', version: 1 },
  ),
);
