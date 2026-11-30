import { DropdownMenu } from 'radix-ui';
import { HIGH_PROTEIN_G, MENU_SORTS, SORT_LABEL } from '../../domain/menu';
import type { MenuSort } from '../../domain/menu';
import { IconCheck, IconSliders } from '../../ui/icons';
import styles from './MenuOptions.module.css';

interface MenuOptionsProps {
  sort: MenuSort;
  onlyHighProtein: boolean;
  /** How many options differ from the default: shown as a badge so a filtered menu is obvious. */
  active: number;
  onSortChange: (sort: MenuSort) => void;
  onOnlyHighProteinChange: (on: boolean) => void;
}

const isSort = (value: string): value is MenuSort => MENU_SORTS.some((sort) => sort === value);

/**
 * Sort and the "20 g o más" filter behind one button, so the menu opens on products instead of
 * controls. A real menu underneath: arrow keys, "1 de 4" and checked states come from Radix.
 */
export function MenuOptions({
  sort,
  onlyHighProtein,
  active,
  onSortChange,
  onOnlyHighProteinChange,
}: MenuOptionsProps) {
  return (
    // Not modal: the menu is a small popover, so the page stays readable (no aria-hidden on the
    // rest, no scroll lock that makes the page jump on phones).
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={styles.trigger} data-active={active > 0 || undefined}>
        <IconSliders />
        Ordenar
        {active > 0 && (
          <span className={styles.badge}>
            {active}
            <span className="visually-hidden"> {active === 1 ? 'activo' : 'activos'}</span>
          </span>
        )}
      </DropdownMenu.Trigger>
      {/* No portal: the menu stays inside <main>, so every piece of the page is in a landmark. */}
      <DropdownMenu.Content
        className={styles.menu}
        align="end"
        sideOffset={8}
        collisionPadding={16}
      >
        <DropdownMenu.Label className={styles.label}>Ordenar por</DropdownMenu.Label>
        <DropdownMenu.RadioGroup
          value={sort}
          onValueChange={(value) => {
            if (isSort(value)) onSortChange(value);
          }}
        >
          {MENU_SORTS.map((option) => (
            <DropdownMenu.RadioItem key={option} value={option} className={styles.item}>
              <span className={styles.mark}>
                <DropdownMenu.ItemIndicator>
                  <IconCheck />
                </DropdownMenu.ItemIndicator>
              </span>
              {SORT_LABEL[option]}
            </DropdownMenu.RadioItem>
          ))}
        </DropdownMenu.RadioGroup>
        <DropdownMenu.Separator className={styles.separator} />
        <DropdownMenu.CheckboxItem
          className={styles.item}
          checked={onlyHighProtein}
          onCheckedChange={onOnlyHighProteinChange}
        >
          <span className={styles.box}>
            <DropdownMenu.ItemIndicator>
              <IconCheck />
            </DropdownMenu.ItemIndicator>
          </span>
          <span className={styles.itemText}>
            Solo {HIGH_PROTEIN_G} g o más
            <span className={styles.hint}>de proteína, con o sin scoop</span>
          </span>
        </DropdownMenu.CheckboxItem>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}
