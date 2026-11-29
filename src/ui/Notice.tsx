import type { ReactNode } from 'react';
import { IconAlert, IconWifiOff } from './icons';
import styles from './Notice.module.css';

interface NoticeProps {
  tone?: 'offline' | 'warning';
  /** role="alert" for problems that just happened (read right away). */
  alert?: boolean;
  children: ReactNode;
}

/** Inline banner: data is old, something ran out, a request failed. Icon + text, never color. */
export function Notice({ tone = 'warning', alert = false, children }: NoticeProps) {
  return (
    <div className={styles.notice} data-tone={tone} role={alert ? 'alert' : undefined}>
      {tone === 'offline' ? (
        <IconWifiOff className={styles.icon} />
      ) : (
        <IconAlert className={styles.icon} />
      )}
      <div className={styles.body}>{children}</div>
    </div>
  );
}
