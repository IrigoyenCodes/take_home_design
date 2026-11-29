/**
 * Shifts every order timestamp so the newest order was created `latestAgoMs` before `now`,
 * keeping the gaps between orders intact. Without this, the seed's fixed dates would make
 * every timer read "hace 5 días".
 */
export function shiftOrdersToNow(db, now = Date.now(), latestAgoMs = 60_000) {
  const createdTimes = db.orders.map((order) => Date.parse(order.createdAt));
  const latest = Math.max(...createdTimes);
  const delta = now - latestAgoMs - latest;
  const shift = (iso) => new Date(Date.parse(iso) + delta).toISOString();

  return {
    ...db,
    orders: db.orders.map((order) => ({
      ...order,
      createdAt: shift(order.createdAt),
      ...(order.statusChangedAt ? { statusChangedAt: shift(order.statusChangedAt) } : {}),
    })),
  };
}
