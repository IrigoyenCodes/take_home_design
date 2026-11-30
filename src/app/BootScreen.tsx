import { Wordmark } from '../ui/Wordmark';
import styles from './BootScreen.module.css';

/** The first paint while the screen's chunk arrives: just the mark, centered. */
export function BootScreen() {
  return (
    <div className={styles.boot} aria-busy="true">
      <Wordmark />
      <p className="visually-hidden">Cargando…</p>
    </div>
  );
}
