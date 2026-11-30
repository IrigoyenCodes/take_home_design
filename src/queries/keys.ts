import type { LocationId } from '../domain/types';

export const keys = {
  menu: ['menu'] as const,
  locations: ['locations'] as const,
  extras: ['extras'] as const,
  /** Prefix for every order query (lists and details). */
  orders: ['orders'] as const,
  ordersAt: (locationId: LocationId) => ['orders', 'list', locationId] as const,
  ordersAll: ['orders', 'list', 'all'] as const,
  order: (id: number) => ['orders', 'detail', id] as const,
};

export const mutationKeys = {
  orderStatus: ['orders', 'status'] as const,
  createOrder: ['orders', 'create'] as const,
  soldOut: ['menu', 'soldOut'] as const,
};

/** Polling intervals (ms). Paused while a mutation of the same resource is in flight. */
export const POLL_MS = {
  barra: 3000,
  tracking: 2500,
  menu: 10_000,
} as const;
