import styles from './Wordmark.module.css';

/** "grano" with the cobalt bean dot. Decorative: the page title carries the meaning. */
export function Wordmark() {
  return (
    <span className={styles.wordmark}>
      <span className={styles.dot} aria-hidden="true" />
      grano
    </span>
  );
}
