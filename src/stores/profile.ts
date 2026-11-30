import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sameItems } from '../domain/favorites';
import type { Favorite } from '../domain/favorites';
import type { Today } from '../domain/recommend';
import type { CartLine, LocationId } from '../domain/types';

// "Tu cuenta" without login (the brief leaves auth out): it lives on this device.

interface ProfileState {
  name: string;
  locationId: LocationId | null;
  today: Today | null;
  favorites: Favorite[];
  activeOrderId: number | null;
  /** Chime on the tracking screen when the order is ready. */
  soundOn: boolean;
  setSoundOn: (on: boolean) => void;
  setName: (name: string) => void;
  setLocation: (locationId: LocationId) => void;
  setToday: (today: Today) => void;
  saveFavorite: (name: string, items: CartLine[]) => string;
  updateFavorite: (id: string, patch: Partial<Pick<Favorite, 'name' | 'items'>>) => void;
  removeFavorite: (id: string) => void;
  /** Puts back a favorite that was just removed ("Deshacer"), keeping its id and count. */
  restoreFavorite: (favorite: Favorite) => void;
  /** After a successful POST: remembers the order and counts it for matching favorites. */
  recordOrder: (orderId: number, items: CartLine[]) => void;
  clearActiveOrder: () => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      name: '',
      locationId: null,
      today: null,
      favorites: [],
      activeOrderId: null,
      soundOn: true,
      setSoundOn: (soundOn) => set({ soundOn }),
      setName: (name) => set({ name: name.trim() }),
      setLocation: (locationId) => set({ locationId }),
      setToday: (today) => set({ today }),
      saveFavorite: (name, items) => {
        const id = crypto.randomUUID();
        const favorite: Favorite = {
          id,
          name: name.trim(),
          items,
          timesOrdered: 1,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ favorites: [...state.favorites, favorite] }));
        return id;
      },
      updateFavorite: (id, patch) =>
        set((state) => ({
          favorites: state.favorites.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        })),
      removeFavorite: (id) =>
        set((state) => ({ favorites: state.favorites.filter((f) => f.id !== id) })),
      restoreFavorite: (favorite) =>
        set((state) =>
          state.favorites.some((f) => f.id === favorite.id)
            ? state
            : { favorites: [...state.favorites, favorite] },
        ),
      recordOrder: (orderId, items) =>
        set((state) => ({
          activeOrderId: orderId,
          favorites: state.favorites.map((f) =>
            sameItems(f.items, items) ? { ...f, timesOrdered: f.timesOrdered + 1 } : f,
          ),
        })),
      clearActiveOrder: () => set({ activeOrderId: null }),
    }),
    { name: 'grano-profile', version: 1 },
  ),
);
