import type { Order } from './types';

/** The only place to tune urgency thresholds (minutes since the order came in). */
export const URGENCY = { tardeMin: 5, atrasadoMin: 10 } as const;

export type Urgency = 'normal' | 'tarde' | 'atrasado';

export const urgencyOf = (ageMin: number): Urgency =>
  ageMin >= URGENCY.atrasadoMin ? 'atrasado' : ageMin >= URGENCY.tardeMin ? 'tarde' : 'normal';

/** Always shown with an icon: urgency is never communicated by color alone. */
export const URGENCY_LABEL: Record<Urgency, string | null> = {
  normal: null,
  tarde: 'Va tarde',
  atrasado: 'Atrasado',
};

export function minutesSince(iso: string, now: number): number {
  return Math.max(0, (now - Date.parse(iso)) / 60_000);
}

/** Time since the order came in. Drives the queue timer and urgency. */
export function orderAgeMin(order: Pick<Order, 'createdAt'>, now: number): number {
  return minutesSince(order.createdAt, now);
}

/** Time an order has been ready and nobody picked it up ("Lleva 4 min esperando"). */
export function waitingMin(
  order: Pick<Order, 'createdAt' | 'statusChangedAt'>,
  now: number,
): number {
  return minutesSince(order.statusChangedAt ?? order.createdAt, now);
}

/** How long a ticket wears the "Nuevo" badge after it comes in. */
export const NEW_BADGE_MS = 10_000;

export function isNew(order: Pick<Order, 'createdAt'>, now: number): boolean {
  return now - Date.parse(order.createdAt) < NEW_BADGE_MS;
}
