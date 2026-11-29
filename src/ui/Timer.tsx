import { formatTimer } from '../lib/format';
import { useNow } from '../lib/useNow';
import styles from './Timer.module.css';

interface TimerProps {
  /** ISO timestamp the timer counts from. */
  since: string;
  label: string;
}

/** Ticking mm:ss. Never announced: it is a <time>, outside the live region. */
export function Timer({ since, label }: TimerProps) {
  const now = useNow();
  const elapsed = now - Date.parse(since);
  return (
    <time className={styles.timer} dateTime={since} aria-label={`${label} ${formatTimer(elapsed)}`}>
      {formatTimer(elapsed)}
    </time>
  );
}
