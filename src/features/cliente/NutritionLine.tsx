import type { Nutrition } from '../../domain/types';
import { formatGrams, formatKcal } from '../../lib/format';
import styles from './NutritionLine.module.css';

/** "25 g proteína · 170 kcal · 4 g azúcar". Protein first and in cobalt; units always spelled. */
export function NutritionLine({ nutrition }: { nutrition: Nutrition }) {
  return (
    <span className={styles.line}>
      <strong className={styles.protein}>{formatGrams(nutrition.protein)} proteína</strong>
      <span aria-hidden="true"> · </span>
      <span>{formatKcal(nutrition.kcal)}</span>
      <span aria-hidden="true"> · </span>
      <span>{formatGrams(nutrition.sugar)} azúcar</span>
    </span>
  );
}
