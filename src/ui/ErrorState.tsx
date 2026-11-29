import { Button } from './Button';
import { IconAlert } from './icons';
import styles from './ErrorState.module.css';

interface ErrorStateProps {
  title: string;
  detail?: string;
  onRetry: () => void;
  retrying?: boolean;
}

/** Full-area error when there is nothing to show yet. role="alert": it is read right away. */
export function ErrorState({ title, detail, onRetry, retrying = false }: ErrorStateProps) {
  return (
    <div className={styles.error} role="alert">
      <IconAlert className={styles.icon} />
      <p className={styles.title}>{title}</p>
      {detail && <p className={styles.detail}>{detail}</p>}
      <Button variant="primary" size="lg" onClick={onRetry} disabled={retrying}>
        {retrying ? 'Reintentando…' : 'Reintentar'}
      </Button>
    </div>
  );
}
