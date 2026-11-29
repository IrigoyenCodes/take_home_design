import type { OrderStatus } from './types';

/**
 * The whole order lifecycle lives here. To add a state (e.g. "cancelado"), add it to the
 * OrderStatus type, to FLOW (or not, if it is a side exit) and to the label maps below.
 */
export const FLOW = [
  'recibido',
  'preparando',
  'listo',
  'entregado',
] as const satisfies readonly OrderStatus[];

/** Columns of the barra queue. "entregado" leaves the queue. */
export const QUEUE_COLUMNS = [
  'recibido',
  'preparando',
  'listo',
] as const satisfies readonly OrderStatus[];

export function next(status: OrderStatus): OrderStatus | null {
  return FLOW[FLOW.indexOf(status) + 1] ?? null;
}

export function prev(status: OrderStatus): OrderStatus | null {
  const index = FLOW.indexOf(status);
  return index > 0 ? (FLOW[index - 1] ?? null) : null;
}

export function isInQueue(status: OrderStatus): boolean {
  return status !== 'entregado';
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  recibido: 'Recibido',
  preparando: 'Preparando',
  listo: 'Listo',
  entregado: 'Entregado',
};

/** Barra button that moves an order one step forward. */
export const ADVANCE_LABEL: Record<OrderStatus, string | null> = {
  recibido: 'Empezar',
  preparando: 'Marcar listo',
  listo: 'Entregar',
  entregado: null,
};

/** "Regresar a Recibido": the manual way back, besides undo. */
export function revertLabel(status: OrderStatus): string | null {
  const previous = prev(status);
  return previous ? `Regresar a ${STATUS_LABEL[previous]}` : null;
}

/** What the customer reads on the tracking screen. */
export const CUSTOMER_MESSAGE: Record<OrderStatus, string> = {
  recibido: 'Recibimos tu pedido',
  preparando: 'Lo estamos preparando',
  listo: '¡Listo! Pasa a barra',
  entregado: 'Que lo disfrutes',
};
