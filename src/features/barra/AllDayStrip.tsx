import type { AllDayEntry } from '../../domain/queue';
import styles from './AllDayStrip.module.css';

/** "All day": everything still to prepare, so the barista batches (3× croissant at once). */
export function AllDayStrip({ entries }: { entries: AllDayEntry[] }) {
  return (
    <section className={styles.strip} aria-labelledby="all-day-title">
      <h2 id="all-day-title" className={styles.title}>
        Por preparar
      </h2>
      {entries.length === 0 ? (
        <p className={styles.none}>Nada pendiente</p>
      ) : (
        // Scrolls sideways on small screens; focusable so keyboards can scroll it too.
        <ul className={styles.list} tabIndex={0} aria-labelledby="all-day-title">
          {entries.map((entry) => (
            <li key={entry.menuId} className={styles.entry}>
              <span className={styles.qty}>{entry.qty}×</span>
              {entry.name}
              {entry.scoops > 0 && <span className={styles.scoop}>{entry.scoops} con scoop</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
