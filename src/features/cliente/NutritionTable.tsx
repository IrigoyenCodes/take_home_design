import { AnimatePresence, motion } from 'motion/react';
import { useId } from 'react';
import type { Nutrition } from '../../domain/types';
import { formatGrams, formatKcal } from '../../lib/format';
import styles from './NutritionTable.module.css';

interface NutritionTableProps {
  nutrition: Nutrition;
  /** Grams the scoop adds, shown next to protein when it is on. */
  scoopGrams: number;
}

/** A number that changes in --dur-base when the scoop goes on or off. */
function Animated({ value }: { value: string }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        className={styles.value}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
}

/** Label language people already know: thick rules, no colors, protein first. */
export function NutritionTable({ nutrition, scoopGrams }: NutritionTableProps) {
  const rows: Array<[string, string]> = [
    ['Energía', formatKcal(nutrition.kcal)],
    ['Azúcares', formatGrams(nutrition.sugar)],
    ['Carbohidratos', formatGrams(nutrition.carbs)],
    ['Grasas', formatGrams(nutrition.fat)],
  ];
  const titleId = useId();
  return (
    <section className={styles.box} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>
        Información nutrimental
        <span className={styles.per}>Por porción{scoopGrams > 0 ? ' · con scoop' : ''}</span>
      </h3>
      <table className={styles.table} aria-labelledby={titleId}>
        <tbody>
          <tr className={styles.protein}>
            <th scope="row">Proteína</th>
            <td>
              {scoopGrams > 0 && <span className={styles.delta}>+{scoopGrams} g del scoop</span>}
              <Animated value={formatGrams(nutrition.protein)} />
            </td>
          </tr>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>
                <Animated value={value} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
