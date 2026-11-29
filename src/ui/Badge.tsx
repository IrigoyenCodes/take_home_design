import type { ReactNode } from 'react';
import styles from './Badge.module.css';

interface BadgeProps {
  tone?: 'inverse' | 'outline' | 'accent';
  children: ReactNode;
}

export function Badge({ tone = 'outline', children }: BadgeProps) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {children}
    </span>
  );
}
