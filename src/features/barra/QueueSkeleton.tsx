import { Skeleton } from '../../ui/Skeleton';
import styles from './QueueSkeleton.module.css';

function TicketSkeleton() {
  return (
    <div className={styles.ticket}>
      <div className={styles.top}>
        <Skeleton height="var(--text-40)" width="40%" />
        <Skeleton height="var(--text-20)" width="20%" />
      </div>
      <Skeleton height="var(--text-24)" width="70%" />
      <Skeleton height="var(--text-20)" width="85%" />
      <Skeleton height="var(--target-barra)" radius="md" />
    </div>
  );
}

/** The real shape of the queue (3 columns, or tabs + 1 column) while the first load runs. */
export function QueueSkeleton({ wide }: { wide: boolean }) {
  const columns = wide ? 3 : 1;
  return (
    <div className={styles.board} data-wide={wide || undefined}>
      <p className="visually-hidden">Cargando la cola…</p>
      {!wide && (
        <div className={styles.tabs}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height="var(--target-barra)" radius="md" />
          ))}
        </div>
      )}
      {Array.from({ length: columns }, (_, i) => (
        <div key={i} className={styles.column}>
          {wide && <Skeleton height="var(--text-24)" width="45%" />}
          <TicketSkeleton />
          <TicketSkeleton />
        </div>
      ))}
    </div>
  );
}
