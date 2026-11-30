import { DropdownMenu } from 'radix-ui';
import { memo, useEffect, useRef } from 'react';
import { isAllergyNote } from '../../domain/notes';
import { soldOutInOrder } from '../../domain/queue';
import { ADVANCE_LABEL, revertLabel } from '../../domain/status';
import type { MenuById, Order } from '../../domain/types';
import { isNew, orderAgeMin, urgencyOf, URGENCY_LABEL, waitingMin } from '../../domain/urgency';
import { useNow } from '../../lib/useNow';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import {
  IconAlert,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconMore,
  IconNote,
  IconSoldOut,
  IconUndo,
} from '../../ui/icons';
import { Skeleton } from '../../ui/Skeleton';
import { Timer } from '../../ui/Timer';
import { takeFocusRequest } from './focusAfterMove';
import styles from './OrderTicket.module.css';

interface OrderTicketProps {
  order: Order;
  menuById: MenuById;
  onAdvance: (order: Order) => void;
  onRevert: (order: Order) => void;
}

/**
 * Ticket anatomy, top to bottom: #number + timer, flags (urgency, Nuevo, Tiene agotado),
 * customer name (wraps, never truncated: it is what the barista calls out), lines, actions.
 */
export const OrderTicket = memo(function OrderTicket({
  order,
  menuById,
  onAdvance,
  onRevert,
}: OrderTicketProps) {
  const now = useNow();
  const ready = order.status === 'listo';
  const urgency = ready ? 'normal' : urgencyOf(orderAgeMin(order, now));
  const urgencyLabel = URGENCY_LABEL[urgency];
  const fresh = isNew(order, now);
  const soldOut = soldOutInOrder(order, menuById);
  const waiting = Math.floor(waitingMin(order, now));
  const advance = ADVANCE_LABEL[order.status];
  const back = revertLabel(order.status);
  const titleId = `ticket-${order.id}`;
  const article = useRef<HTMLElement>(null);

  // This copy just mounted in the column the order moved to: keep the barista's focus here.
  useEffect(() => {
    if (takeFocusRequest(order.id, order.status)) article.current?.focus();
  }, [order.id, order.status]);

  return (
    <article
      ref={article}
      id={`order-${order.id}`}
      tabIndex={-1}
      className={styles.ticket}
      data-urgency={urgency}
      data-status={order.status}
      data-new={fresh || undefined}
      aria-labelledby={titleId}
    >
      <div className={styles.top}>
        <h3 id={titleId} className={styles.number}>
          <span className="visually-hidden">Pedido </span>#{order.id}
        </h3>
        <Timer
          since={ready ? (order.statusChangedAt ?? order.createdAt) : order.createdAt}
          label={ready ? 'Listo desde hace' : 'En cola desde hace'}
        />
      </div>

      {(urgencyLabel || ready || fresh || soldOut.size > 0) && (
        <ul className={styles.flags} aria-label="Avisos">
          {urgencyLabel && (
            <li className={styles.urgency} data-urgency={urgency}>
              {urgency === 'atrasado' ? <IconAlert /> : <IconClock />}
              {urgencyLabel}
            </li>
          )}
          {ready && (
            <li className={styles.urgency} data-urgency="listo">
              <IconCheck />
              {waiting < 1 ? 'Recién listo' : `Lleva ${waiting} min esperando`}
            </li>
          )}
          {fresh && (
            <li>
              <Badge tone="accent">Nuevo</Badge>
            </li>
          )}
          {soldOut.size > 0 && (
            <li>
              <Badge tone="outline">
                <IconSoldOut />
                Tiene agotado
              </Badge>
            </li>
          )}
        </ul>
      )}

      <p className={styles.customer}>{order.customer}</p>

      <ul className={styles.lines} aria-label="Productos">
        {order.items.map((item, index) => {
          const allergy = isAllergyNote(item.notes);
          const gone = soldOut.has(item.menuId);
          return (
            <li
              key={`${item.menuId}-${index}`}
              className={styles.line}
              data-sold-out={gone || undefined}
            >
              <span className={styles.qty} data-many={item.qty > 1 || undefined}>
                {item.qty}×
              </span>
              <div className={styles.lineBody}>
                <p className={styles.itemName}>
                  <span className={styles.itemText}>
                    {menuById.get(item.menuId)?.name ??
                      (menuById.size === 0 ? (
                        <Skeleton width="var(--width-menu)" height="var(--text-20)" inline />
                      ) : (
                        'Producto que ya no está'
                      ))}
                  </span>
                  {item.extras?.includes('scoop') && <span className={styles.scoop}>+ scoop</span>}
                  {gone && (
                    <span className={styles.goneTag}>
                      <IconSoldOut />
                      Se acabó
                    </span>
                  )}
                </p>
                {item.notes && (
                  <p className={styles.note} data-allergy={allergy || undefined}>
                    {allergy ? <IconAlert /> : <IconNote />}
                    <span>
                      {allergy ? (
                        <strong className={styles.noteLabel}>Alergia </strong>
                      ) : (
                        <span className="visually-hidden">Nota: </span>
                      )}
                      {item.notes}
                    </span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {(advance || back) && (
        <div className={styles.actions}>
          {advance && (
            <Button variant="primary" size="lg" block onClick={() => onAdvance(order)}>
              {advance}
              <span className="visually-hidden"> el #{order.id}</span>
              <IconArrowRight />
            </Button>
          )}
          {back && (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger
                className={styles.more}
                aria-label={`Más acciones del #${order.id}`}
              >
                <IconMore />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className={styles.menu} align="end" sideOffset={8}>
                  <DropdownMenu.Item className={styles.menuItem} onSelect={() => onRevert(order)}>
                    <IconUndo />
                    {back}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}
        </div>
      )}
    </article>
  );
});
