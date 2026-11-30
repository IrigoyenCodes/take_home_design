import { memo } from 'react';
import { artFor } from '../../domain/categories';
import type { MenuItem } from '../../domain/types';
import { formatGrams, formatMoney } from '../../lib/format';
import { IconPlus, IconSoldOut } from '../../ui/icons';
import { ProductArt } from '../../ui/ProductArt';
import styles from './MenuRow.module.css';

interface MenuRowProps {
  item: MenuItem;
  soldOut: boolean;
  /** The figures the row shows (see rowNutrition in domain/menu). */
  protein: number;
  /** Sorting by sugar: the row also says how much, so the order makes sense. */
  sugar: number | null;
  withScoop: boolean;
  /** 20 g or more: the grams go cobalt; below that they stay quiet. */
  high: boolean;
  onOpen: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

/**
 * Calm on purpose: drawing, name and one line (price + protein). Kcal, sugar and the scoop live in
 * the product sheet. Two targets: the row opens the sheet; "+" adds one right away.
 * Sold out stays in place, in grey, with the reason in words.
 */
export const MenuRow = memo(function MenuRow({
  item,
  soldOut,
  protein,
  sugar,
  withScoop,
  high,
  onOpen,
  onQuickAdd,
}: MenuRowProps) {
  return (
    <li className={styles.row} data-sold-out={soldOut || undefined}>
      <button
        type="button"
        className={styles.open}
        aria-haspopup="dialog"
        onClick={() => onOpen(item)}
      >
        <span className={styles.thumb}>
          <ProductArt art={artFor(item)} />
        </span>
        <span className={styles.text}>
          <span className={styles.name}>{item.name}</span>
          <span className={styles.meta}>
            <span className={styles.price}>{formatMoney(item.price)}</span>
            <span aria-hidden="true"> · </span>
            {soldOut ? (
              <span className={styles.soldOut}>
                <IconSoldOut />
                Se acabó por hoy
              </span>
            ) : (
              <>
                <span className={styles.protein} data-high={high || undefined}>
                  {formatGrams(protein)} {withScoop ? 'con scoop' : 'proteína'}
                </span>
                {sugar !== null && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>{formatGrams(sugar)} azúcar</span>
                  </>
                )}
              </>
            )}
          </span>
        </span>
      </button>
      <button
        type="button"
        className={styles.add}
        aria-label={`Agregar ${item.name}`}
        disabled={soldOut}
        onClick={() => onQuickAdd(item)}
      >
        <IconPlus />
      </button>
    </li>
  );
});
