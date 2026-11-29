import { withSoldOut } from '../domain/locations';
import type { LocationId, MenuItem, Order } from '../domain/types';

// Pure cache transforms used by optimistic updates. They touch ONE order or ONE item and leave
// everything else as it is, so a rollback never undoes someone else's change.

/** Order caches hold either a list (barra) or a single order (tracking). */
export type OrdersCache = Order[] | Order | undefined;

export function patchOrders(data: OrdersCache, id: number, patch: Partial<Order>): OrdersCache {
  if (Array.isArray(data))
    return data.map((order) => (order.id === id ? { ...order, ...patch } : order));
  if (data?.id === id) return { ...data, ...patch };
  return data;
}

export function findOrder(
  caches: ReadonlyArray<readonly [unknown, OrdersCache]>,
  id: number,
): Order | undefined {
  for (const [, data] of caches) {
    const found = Array.isArray(data)
      ? data.find((o) => o.id === id)
      : data?.id === id
        ? data
        : undefined;
    if (found) return found;
  }
  return undefined;
}

export function setSoldOutInMenu(
  menu: MenuItem[] | undefined,
  menuId: number,
  locationId: LocationId,
  soldOut: boolean,
): MenuItem[] | undefined {
  return menu?.map((item) =>
    item.id === menuId
      ? { ...item, soldOutAt: withSoldOut(item.soldOutAt, locationId, soldOut) }
      : item,
  );
}
