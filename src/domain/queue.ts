import { QUEUE_COLUMNS } from './status';
import type { LocationId, MenuById, Order, OrderStatus } from './types';

// Barra queue: what goes first, the "All day" strip and the customer's place in line.

/**
 * Oldest first, so the top ticket is always the one to do next.
 * "Listo" is ordered by when it became ready (who has been waiting the longest).
 */
export function sortColumn(orders: readonly Order[], status: OrderStatus): Order[] {
  const time = (o: Order) =>
    Date.parse(status === 'listo' ? (o.statusChangedAt ?? o.createdAt) : o.createdAt);
  return orders.filter((o) => o.status === status).sort((a, b) => time(a) - time(b) || a.id - b.id);
}

export function queueColumns(
  orders: readonly Order[],
): Record<(typeof QUEUE_COLUMNS)[number], Order[]> {
  return {
    recibido: sortColumn(orders, 'recibido'),
    preparando: sortColumn(orders, 'preparando'),
    listo: sortColumn(orders, 'listo'),
  };
}

export interface AllDayEntry {
  menuId: number;
  name: string;
  qty: number;
  scoops: number;
}

/** "3× Croissant · 2× Flat white": everything still to prepare (recibido + preparando). */
export function allDay(orders: readonly Order[], menuById: MenuById): AllDayEntry[] {
  const totals = new Map<number, AllDayEntry>();
  for (const order of orders) {
    if (order.status !== 'recibido' && order.status !== 'preparando') continue;
    for (const item of order.items) {
      const entry = totals.get(item.menuId) ?? {
        menuId: item.menuId,
        name: menuById.get(item.menuId)?.name ?? `Producto ${item.menuId}`,
        qty: 0,
        scoops: 0,
      };
      entry.qty += item.qty;
      if (item.extras?.includes('scoop')) entry.scoops += item.qty;
      totals.set(item.menuId, entry);
    }
  }
  return [...totals.values()].sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name, 'es'));
}

/** "Hay 2 pedidos antes del tuyo": orders at the same branch, still pending, placed earlier. */
export function ordersAhead(orders: readonly Order[], mine: Order): number {
  if (mine.status !== 'recibido' && mine.status !== 'preparando') return 0;
  return orders.filter(
    (o) =>
      o.id !== mine.id &&
      o.locationId === mine.locationId &&
      (o.status === 'recibido' || o.status === 'preparando') &&
      (Date.parse(o.createdAt) < Date.parse(mine.createdAt) ||
        (o.createdAt === mine.createdAt && o.id < mine.id)),
  ).length;
}

/**
 * "Tiene agotado": items of a pending order that ran out at its branch after it was placed.
 * Returns menu ids, so the ticket can mark each line.
 */
export function soldOutInOrder(order: Order, menuById: MenuById): Set<number> {
  if (order.status !== 'recibido' && order.status !== 'preparando') return new Set();
  return new Set(
    order.items
      .map((item) => item.menuId)
      .filter((id) => menuById.get(id)?.soldOutAt.includes(order.locationId)),
  );
}

/** Orders still in the queue per branch ("Polanco Express · 2 en cola" in the barra picker). */
export function queuedByLocation(orders: readonly Order[]): Partial<Record<LocationId, number>> {
  const counts: Partial<Record<LocationId, number>> = {};
  for (const order of orders) {
    if (order.status === 'entregado') continue;
    counts[order.locationId] = (counts[order.locationId] ?? 0) + 1;
  }
  return counts;
}
