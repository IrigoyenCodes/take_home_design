import { LayoutGroup, MotionConfig } from 'motion/react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDocumentTheme, useDocumentTitle } from '../../app/useDocumentTheme';
import { soldOutCount } from '../../domain/categories';
import { allDay, queueColumns } from '../../domain/queue';
import { indexMenu } from '../../domain/types';
import type { LocationId } from '../../domain/types';
import { motionTokens } from '../../lib/motion';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useNow } from '../../lib/useNow';
import { useWakeLock } from '../../lib/useWakeLock';
import { useLocations } from '../../queries/catalog';
import { useMenu } from '../../queries/menu';
import { useOrdersAt } from '../../queries/orders';
import { ErrorState } from '../../ui/ErrorState';
import { IconWifiOff } from '../../ui/icons';
import { AllDayStrip } from './AllDayStrip';
import { AvailabilitySheet } from './AvailabilitySheet';
import { QueueBoard } from './QueueBoard';
import { QueueHeader } from './QueueHeader';
import { QueueSkeleton } from './QueueSkeleton';
import { useBarraActions, useUndoShortcut } from './useBarraActions';
import styles from './QueueScreen.module.css';

const LOCATION_IDS: readonly LocationId[] = ['roma', 'coyoacan', 'polanco'];

function locationFrom(value: string | null): LocationId {
  return LOCATION_IDS.find((id) => id === value) ?? 'roma';
}

/** Literal on purpose: CSS variables can't be read inside media queries (see tokens.css). */
const WIDE = '(min-width: 900px)';

export function QueueScreen() {
  useDocumentTheme('barra');
  const [params, setParams] = useSearchParams();
  const locationId = locationFrom(params.get('sucursal'));
  const orders = useOrdersAt(locationId);
  const menu = useMenu();
  const locations = useLocations();
  const wide = useMediaQuery(WIDE);
  const wakeLock = useWakeLock();
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const actions = useBarraActions(locationId);
  useUndoShortcut(actions.undoLast);

  const columns = useMemo(() => queueColumns(orders.data ?? []), [orders.data]);
  const menuById = useMemo(() => indexMenu(menu.data ?? []), [menu.data]);
  const strip = useMemo(() => allDay(orders.data ?? [], menuById), [orders.data, menuById]);
  const locationName = locations.data?.find((l) => l.id === locationId)?.name ?? 'Sucursal';
  const pending = orders.data ? columns.recibido.length : null;
  useDocumentTitle(pending === null ? 'Barra · Grano' : `(${pending}) Barra · Grano`);

  const { base, easeOut } = motionTokens();
  const failing = orders.isError && orders.data !== undefined;

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: base, ease: easeOut }}>
      <div className={styles.screen}>
        <QueueHeader
          locationId={locationId}
          locations={locations.data}
          onLocationChange={(id) => setParams({ sucursal: id }, { replace: true })}
          updatedAt={orders.dataUpdatedAt}
          failing={failing}
          soldOut={menu.data ? soldOutCount(menu.data, locationId) : 0}
          onOpenAvailability={() => setAvailabilityOpen(true)}
          undoLabel={actions.last?.label}
          onUndo={actions.undoLast}
          wakeLock={wakeLock}
        />

        <main className={styles.main} aria-busy={orders.isPending}>
          {orders.isPending ? (
            <QueueSkeleton wide={wide} />
          ) : !orders.data ? (
            <ErrorState
              title="No pudimos cargar la cola"
              detail="Revisa la conexión. Los pedidos no se pierden: siguen en el sistema."
              onRetry={() => void orders.refetch()}
              retrying={orders.isFetching}
            />
          ) : (
            <>
              {failing && <StaleBanner updatedAt={orders.dataUpdatedAt} />}
              {menu.data && <AllDayStrip entries={strip} />}
              <LayoutGroup>
                <QueueBoard
                  wide={wide}
                  columns={columns}
                  menuById={menuById}
                  onAdvance={actions.advance}
                  onRevert={actions.revert}
                />
              </LayoutGroup>
            </>
          )}
        </main>

        <AvailabilitySheet
          open={availabilityOpen}
          onOpenChange={setAvailabilityOpen}
          locationId={locationId}
          locationName={locationName}
          menu={menu}
          onSetSoldOut={actions.setItemSoldOut}
        />
      </div>
    </MotionConfig>
  );
}

/** Polling failed but there is data: keep the queue usable and say how old it is. */
function StaleBanner({ updatedAt }: { updatedAt: number }) {
  const now = useNow();
  const seconds = Math.max(0, Math.round((now - updatedAt) / 1000));
  return (
    <div className={styles.stale}>
      <IconWifiOff className={styles.staleIcon} />
      <p role="alert" className={styles.staleTitle}>
        Sin conexión · reintentando
      </p>
      <p className={styles.staleAge}>Datos de hace {seconds} s</p>
    </div>
  );
}
