import { Tabs } from 'radix-ui';
import { useState } from 'react';
import { QUEUE_COLUMNS, STATUS_LABEL } from '../../domain/status';
import type { MenuById, Order } from '../../domain/types';
import { orderAgeMin, urgencyOf } from '../../domain/urgency';
import { useNow } from '../../lib/useNow';
import { IconAlert } from '../../ui/icons';
import { TicketList } from './TicketList';
import type { QueueStatus } from './TicketList';
import styles from './QueueBoard.module.css';

interface QueueBoardProps {
  wide: boolean;
  columns: Record<QueueStatus, Order[]>;
  menuById: MenuById;
  onAdvance: (order: Order) => void;
  onRevert: (order: Order) => void;
}

/** ≥ 900 px: three columns side by side. Below: fixed tabs, one column at a time. */
export function QueueBoard({ wide, ...props }: QueueBoardProps) {
  return wide ? <Columns {...props} /> : <QueueTabs {...props} />;
}

type BoardProps = Omit<QueueBoardProps, 'wide'>;

function Count({ n }: { n: number }) {
  return (
    <span className={styles.count}>
      {n}
      <span className="visually-hidden"> {n === 1 ? 'pedido' : 'pedidos'}</span>
    </span>
  );
}

function Columns({ columns, ...list }: BoardProps) {
  return (
    <div className={styles.columns}>
      {QUEUE_COLUMNS.map((status) => (
        <section key={status} className={styles.column} aria-labelledby={`col-${status}`}>
          <h2 id={`col-${status}`} className={styles.columnTitle}>
            {STATUS_LABEL[status]}
            <Count n={columns[status].length} />
          </h2>
          <div className={styles.columnBody}>
            <TicketList status={status} orders={columns[status]} {...list} />
          </div>
        </section>
      ))}
    </div>
  );
}

function QueueTabs({ columns, ...list }: BoardProps) {
  const [tab, setTab] = useState<QueueStatus>('recibido');
  const now = useNow();
  // A hidden tab with late orders says so: the barista on "Preparando" still sees Recibido burn.
  const hasOverdue = (status: QueueStatus) =>
    status !== 'listo' &&
    columns[status].some((o) => urgencyOf(orderAgeMin(o, now)) === 'atrasado');

  return (
    <Tabs.Root
      className={styles.tabs}
      value={tab}
      onValueChange={(value) => setTab(value as QueueStatus)}
    >
      <Tabs.List className={styles.tabList} aria-label="Columnas de la cola">
        {QUEUE_COLUMNS.map((status) => (
          <Tabs.Trigger key={status} value={status} className={styles.tab}>
            {STATUS_LABEL[status]}
            <span className={styles.tabMeta}>
              <Count n={columns[status].length} />
              {hasOverdue(status) && (
                <>
                  <IconAlert className={styles.tabAlert} />
                  <span className="visually-hidden">, con atrasados</span>
                </>
              )}
            </span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {QUEUE_COLUMNS.map((status) => (
        <Tabs.Content key={status} value={status} className={styles.panel}>
          <TicketList status={status} orders={columns[status]} {...list} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
