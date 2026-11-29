import { memo } from 'react';
import type { MenuItem } from '../../domain/types';
import { formatMoney } from '../../lib/format';
import { IconPlus, IconSoldOut } from '../../ui/icons';
import { NutritionLine } from './NutritionLine';
import styles from './MenuRow.module.css';

interface MenuRowProps {
  item: MenuItem;
  soldOut: boolean;
  /** Protein with a scoop, when the item takes one ("Con scoop: 26 g"). */
  scoopProtein: number | null;
  onOpen: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

/**
 * Two targets: the row opens the product sheet; "+" adds one right away (no sheet, one tap).
 * Sold out stays in place, dimmed, with the reason in words.
 */
export const MenuRow = memo(function MenuRow({
  item,
  soldOut,
  scoopProtein,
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
        <span className={styles.name}>{item.name}</span>
        <span className={styles.price}>{formatMoney(item.price)}</span>
        <span className={styles.meta}>
          {soldOut ? (
            <span className={styles.soldOut}>
              <IconSoldOut />
              Se acabó por hoy
            </span>
          ) : (
            <NutritionLine nutrition={item.nutrition} />
          )}
          {scoopProtein !== null && !soldOut && (
            <span className={styles.scoop}>Con scoop: {scoopProtein} g</span>
          )}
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
