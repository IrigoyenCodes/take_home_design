import type { ReactNode } from 'react';
import type { Training } from '../../domain/recommend';
import styles from './TrainingIcon.module.css';

// Two-tone illustrations for the quiz cards: cobalto-suave disc, ink lines, one cobalt shape.

const GLYPHS: Record<Training, ReactNode> = {
  pierna: (
    <>
      <path className={styles.line} d="M22 31 V23 a10 10 0 0 1 20 0 V31" />
      <circle className={styles.fill} cx="32" cy="39" r="13" />
      <path className={styles.cream} d="M27 35 h10" />
    </>
  ),
  torso: (
    <>
      <path className={styles.line} d="M18 32 H46" />
      <rect className={styles.fill} x="12" y="22" width="7" height="20" rx="2" />
      <rect className={styles.fill} x="45" y="22" width="7" height="20" rx="2" />
      <rect className={styles.ink} x="20" y="26" width="4" height="12" rx="1" />
      <rect className={styles.ink} x="40" y="26" width="4" height="12" rx="1" />
    </>
  ),
  brazos: (
    <>
      <path
        className={styles.fill}
        d="M20 44 C18 32 24 24 32 22 C40 20 46 26 44 32 C42 38 34 36 30 40 Z"
      />
      <path className={styles.line} d="M20 44 L34 44" />
      <path className={styles.cream} d="M33 27 q4 2 6 6" />
    </>
  ),
  cardio: (
    <>
      <path
        className={styles.fill}
        d="M32 46 C32 46 17 37 17 27 a8 8 0 0 1 15 -4 a8 8 0 0 1 15 4 C47 37 32 46 32 46 Z"
      />
      <path className={styles.cream} d="M20 31 H27 L30 26 L34 36 L37 31 H44" />
    </>
  ),
  pre: (
    <>
      <path className={styles.fill} d="M35 14 L20 35 H31 L28 50 L44 28 H33 Z" />
      <path className={styles.outline} d="M35 14 L20 35 H31 L28 50 L44 28 H33 Z" />
    </>
  ),
  descanso: (
    <>
      <path className={styles.fill} d="M38 44 A14 14 0 1 1 28 20 A11 11 0 0 0 38 44 Z" />
      <path className={styles.line} d="M42 18 v6 M39 21 h6" />
    </>
  ),
};

export function TrainingIcon({ training }: { training: Training }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={styles.icon}>
      <circle className={styles.disc} cx="32" cy="32" r="30" />
      {GLYPHS[training]}
    </svg>
  );
}
