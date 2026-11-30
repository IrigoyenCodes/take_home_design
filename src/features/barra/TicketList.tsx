import { AnimatePresence, motion } from 'motion/react';
import type { QUEUE_COLUMNS } from '../../domain/status';
import type { MenuById, Order } from '../../domain/types';
import { isNew } from '../../domain/urgency';
import { useNow } from '../../lib/useNow';
import { OrderTicket } from './OrderTicket';
import styles from './TicketList.module.css';

export type QueueStatus = (typeof QUEUE_COLUMNS)[number];

/** Personality for an empty column (PLAN §12). */
const EMPTY: Record<QueueStatus, { title: string; detail: string }> = {
  recibido: { title: 'Nada en cola', detail: 'Buen momento para purgar la vaporera.' },
  preparando: { title: 'Nada en la máquina', detail: 'Empieza el siguiente de Recibido.' },
  listo: { title: 'Nadie esperando en barra', detail: 'Todo lo listo ya se entregó.' },
};

interface TicketListProps {
  status: QueueStatus;
  orders: Order[];
  menuById: MenuById;
  onAdvance: (order: Order) => void;
  onRevert: (order: Order) => void;
}

/**
 * The list stays mounted when it empties, so the last ticket can animate out. Moves between
 * columns share a layoutId (one motion, ≤ 200 ms); reduced motion falls back to opacity.
 */
export function TicketList({ status, orders, menuById, onAdvance, onRevert }: TicketListProps) {
  // Only orders that just came in slide in; a ticket moving from another column only moves.
  const now = useNow();
  return (
    <>
      <ol className={styles.list} data-column={status}>
        <AnimatePresence initial={false} mode="popLayout">
          {orders.map((order) => (
            <motion.li
              key={order.id}
              layout="position"
              layoutId={`ticket-${order.id}`}
              initial={isNew(order, now) ? { opacity: 0, y: -16 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <OrderTicket
                order={order}
                menuById={menuById}
                onAdvance={onAdvance}
                onRevert={onRevert}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      {orders.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>{EMPTY[status].title}</p>
          <p className={styles.emptyDetail}>{EMPTY[status].detail}</p>
        </div>
      )}
    </>
  );
}
