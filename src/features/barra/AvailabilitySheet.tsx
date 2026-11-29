import type { UseQueryResult } from '@tanstack/react-query';
import { availabilitySections } from '../../domain/categories';
import { isSoldOutAt } from '../../domain/locations';
import type { LocationId, MenuItem } from '../../domain/types';
import { ErrorState } from '../../ui/ErrorState';
import { IconSoldOut } from '../../ui/icons';
import { Sheet } from '../../ui/Sheet';
import { Skeleton } from '../../ui/Skeleton';
import { Switch } from '../../ui/Switch';
import styles from './AvailabilitySheet.module.css';

interface AvailabilitySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: LocationId;
  locationName: string;
  menu: UseQueryResult<MenuItem[]>;
  onSetSoldOut: (item: MenuItem, soldOut: boolean) => void;
}

/**
 * "86" per branch. Only food has a switch (drinks are made to order). Rows keep their place
 * when toggled: a row that jumps under the finger gets the wrong tap.
 */
export function AvailabilitySheet({
  open,
  onOpenChange,
  locationId,
  locationName,
  menu,
  onSetSoldOut,
}: AvailabilitySheetProps) {
  const sections = menu.data ? availabilitySections(menu.data, locationId) : [];

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Disponibilidad"
      description={`${locationName} · Las bebidas no se agotan: aquí solo hay bowls y antojos.`}
    >
      {menu.isPending ? (
        <div className={styles.loading}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height="var(--target-barra)" radius="md" />
          ))}
        </div>
      ) : menu.isError && !menu.data ? (
        <ErrorState
          title="No pudimos cargar el menú"
          detail="Revisa tu conexión."
          onRetry={() => void menu.refetch()}
          retrying={menu.isFetching}
        />
      ) : sections.length === 0 ? (
        <p className={styles.none}>
          {locationName} solo sirve bebidas: aquí no hay nada que se pueda agotar.
        </p>
      ) : (
        sections.map((section) => (
          <section
            key={section.category}
            className={styles.section}
            aria-labelledby={`avail-${section.category}`}
          >
            <h3 id={`avail-${section.category}`} className={styles.sectionTitle}>
              {section.label}
            </h3>
            <ul className={styles.rows}>
              {section.items.map((item) => {
                const soldOut = isSoldOutAt(item, locationId);
                const id = `avail-item-${item.id}`;
                return (
                  <li key={item.id} className={styles.row} data-sold-out={soldOut || undefined}>
                    <label htmlFor={id} className={styles.label}>
                      <span className={styles.name}>{item.name}</span>
                      <span className="visually-hidden">, disponible</span>
                      <span className={styles.state} aria-hidden="true">
                        {soldOut ? (
                          <>
                            <IconSoldOut />
                            Agotado
                          </>
                        ) : (
                          'Disponible'
                        )}
                      </span>
                    </label>
                    <Switch
                      id={id}
                      checked={!soldOut}
                      onCheckedChange={(available) => onSetSoldOut(item, !available)}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </Sheet>
  );
}
