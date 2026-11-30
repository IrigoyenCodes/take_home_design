import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MutateOptions } from '@tanstack/react-query';
import { useCallback } from 'react';
import { resolveCart, toOrderItems } from '../domain/cart';
import type { ResolvedLine } from '../domain/cart';
import { indexExtras, indexMenu } from '../domain/types';
import type { CartLine, LocationId, Order, OrderStatus } from '../domain/types';
import { api, ApiError } from '../lib/api';
import { findOrder, patchOrders } from './cache';
import type { OrdersCache } from './cache';
import { extrasQueryOptions } from './catalog';
import { keys, mutationKeys, POLL_MS } from './keys';
import { menuQueryOptions } from './menu';

/** Barra queue of one branch, every 3 s. Paused while an order mutation is in flight. */
export function useOrdersAt(locationId: LocationId) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.ordersAt(locationId),
    queryFn: () => api.get<Order[]>(`/orders?locationId=${locationId}`),
    refetchInterval: () =>
      qc.isMutating({ mutationKey: keys.orders }) > 0 ? false : POLL_MS.barra,
  });
}

/** Every branch's orders, for the barra picker counts. Same 3 s polling and pause rule. */
export function useAllOrders() {
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.ordersAll,
    queryFn: () => api.get<Order[]>('/orders'),
    refetchInterval: () =>
      qc.isMutating({ mutationKey: keys.orders }) > 0 ? false : POLL_MS.barra,
  });
}

/** Tracking: every 2.5 s until the order is delivered. Stops if the order doesn't exist. */
export function useOrder(id: number) {
  return useQuery({
    queryKey: keys.order(id),
    queryFn: () => api.get<Order>(`/orders/${id}`),
    enabled: Number.isInteger(id) && id > 0,
    refetchInterval: (query) => {
      const { data, error } = query.state;
      if (data?.status === 'entregado') return false;
      if (error instanceof ApiError && error.status === 404) return false;
      return POLL_MS.tracking;
    },
  });
}

interface StatusVars {
  id: number;
  status: OrderStatus;
  at: string;
}

interface StatusContext {
  id: number;
  previous: Pick<Order, 'status' | 'statusChangedAt'> | null;
}

/**
 * Advance or revert an order. Optimistic in every cached list and detail; on error it restores
 * ONLY that order (never the whole list, which would undo other baristas' changes).
 */
export function useSetOrderStatus() {
  const qc = useQueryClient();
  const mutation = useMutation<Order, Error, StatusVars, StatusContext>({
    mutationKey: mutationKeys.orderStatus,
    mutationFn: ({ id, status, at }) =>
      api.patch<Order>(`/orders/${id}`, { status, statusChangedAt: at }),
    onMutate: async ({ id, status, at }) => {
      await qc.cancelQueries({ queryKey: keys.orders });
      const current = findOrder(qc.getQueriesData<OrdersCache>({ queryKey: keys.orders }), id);
      qc.setQueriesData<OrdersCache>({ queryKey: keys.orders }, (data) =>
        patchOrders(data, id, { status, statusChangedAt: at }),
      );
      return {
        id,
        previous: current
          ? { status: current.status, statusChangedAt: current.statusChangedAt }
          : null,
      };
    },
    onError: (_error, _vars, ctx) => {
      const previous = ctx?.previous;
      if (!ctx || !previous) return;
      qc.setQueriesData<OrdersCache>({ queryKey: keys.orders }, (data) =>
        patchOrders(data, ctx.id, previous),
      );
    },
    onSettled: () => {
      if (qc.isMutating({ mutationKey: mutationKeys.orderStatus }) === 1) {
        void qc.invalidateQueries({ queryKey: keys.orders });
      }
    },
  });

  const { mutate } = mutation;
  const setStatus = useCallback(
    (
      id: number,
      status: OrderStatus,
      options?: MutateOptions<Order, Error, StatusVars, StatusContext>,
    ) => mutate({ id, status, at: new Date().toISOString() }, options),
    [mutate],
  );

  return { ...mutation, setStatus };
}

/** Thrown before the POST when the fresh menu says something in the cart can't be ordered. */
export class CartBlockedError extends Error {
  readonly issues: ResolvedLine[];

  constructor(issues: ResolvedLine[]) {
    super('The cart has items that can no longer be ordered');
    this.name = 'CartBlockedError';
    this.issues = issues;
  }
}

interface CreateOrderVars {
  customer: string;
  locationId: LocationId;
  lines: CartLine[];
}

/**
 * Not optimistic: the order number comes from the server. Refetches the menu first
 * (staleTime 0) so a product that just ran out never reaches the barra.
 */
export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation<Order, Error, CreateOrderVars>({
    mutationKey: mutationKeys.createOrder,
    mutationFn: async ({ customer, locationId, lines }) => {
      const [menu, extras] = await Promise.all([
        qc.fetchQuery({ ...menuQueryOptions, staleTime: 0 }),
        qc.ensureQueryData(extrasQueryOptions),
      ]);
      const summary = resolveCart(lines, indexMenu(menu), indexExtras(extras), locationId);
      if (!summary.canSubmit) throw new CartBlockedError(summary.issues);

      const at = new Date().toISOString();
      const body: Omit<Order, 'id'> = {
        locationId,
        customer: customer.trim(),
        items: toOrderItems(lines),
        status: 'recibido',
        createdAt: at,
        statusChangedAt: at,
      };
      return api.post<Order>('/orders', body);
    },
    onSuccess: (order) => {
      qc.setQueryData(keys.order(order.id), order);
      void qc.invalidateQueries({ queryKey: keys.ordersAt(order.locationId) });
    },
  });
}
