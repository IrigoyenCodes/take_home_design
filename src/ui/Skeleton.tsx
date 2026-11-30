import type { CSSProperties } from 'react';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  /** Any CSS length, ideally a token: "var(--text-40)". */
  height?: CSSProperties['height'];
  width?: CSSProperties['width'];
  radius?: 'sm' | 'md';
  /** Sits inside a line of text (a name still loading) instead of taking its own row. */
  inline?: boolean;
}

/** Placeholder block with the shape of the real content. Always decorative. */
export function Skeleton({
  height = 'var(--text-20)',
  width = '100%',
  radius = 'sm',
  inline = false,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={styles.skeleton}
      data-radius={radius}
      data-inline={inline || undefined}
      style={{ height, width }}
    />
  );
}
