import type { Location, LocationId } from '../../domain/types';
import { useNow } from '../../lib/useNow';
import type { useWakeLock } from '../../lib/useWakeLock';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { IconCheck, IconScreen, IconStore, IconUndo, IconWifiOff } from '../../ui/icons';
import { Wordmark } from '../../ui/Wordmark';
import styles from './QueueHeader.module.css';

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);
const UNDO_KEYS = IS_MAC ? '⌘Z' : 'Ctrl Z';

interface QueueHeaderProps {
  locationId: LocationId;
  locations: Location[] | undefined;
  /** Orders in the queue per branch: an order placed at another branch doesn't go unseen. */
  queued: Partial<Record<LocationId, number>>;
  onLocationChange: (id: LocationId) => void;
  updatedAt: number;
  failing: boolean;
  soldOut: number;
  onOpenAvailability: () => void;
  undoLabel: string | undefined;
  onUndo: () => void;
  wakeLock: ReturnType<typeof useWakeLock>;
}

export function QueueHeader(props: QueueHeaderProps) {
  const { locationId, locations, onLocationChange, soldOut, undoLabel, wakeLock } = props;

  return (
    <header className={styles.header}>
      <div className={styles.brandRow}>
        <h1 className={styles.brand}>
          <Wordmark />
          <span className={styles.brandSuffix}>barra</span>
        </h1>
        <LiveIndicator updatedAt={props.updatedAt} failing={props.failing} />
      </div>

      <div className={styles.controls}>
        <label className={styles.location}>
          <span className="visually-hidden">Sucursal</span>
          <select
            className={styles.select}
            value={locationId}
            onChange={(event) => onLocationChange(event.target.value as LocationId)}
          >
            {(locations ?? []).map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
                {props.queued[location.id] ? ` · ${props.queued[location.id]} en cola` : ''}
              </option>
            ))}
            {!locations && <option value={locationId}>Cargando…</option>}
          </select>
        </label>

        <Button
          className={styles.availability}
          onClick={props.onOpenAvailability}
          aria-haspopup="dialog"
        >
          <IconStore />
          Disponibilidad
          {soldOut > 0 && (
            <Badge tone="inverse">
              {soldOut} {soldOut === 1 ? 'agotado' : 'agotados'}
            </Badge>
          )}
        </Button>

        <Button
          className={styles.undo}
          onClick={props.onUndo}
          disabled={!undoLabel}
          aria-keyshortcuts="Meta+Z Control+Z"
          title={undoLabel ? `Deshacer: ${undoLabel}` : 'Nada que deshacer'}
        >
          <IconUndo />
          <span className={styles.undoText}>Recuperar último</span>
          {undoLabel && <span className="visually-hidden">: {undoLabel}</span>}
          <kbd className={styles.kbd} aria-hidden="true">
            {UNDO_KEYS}
          </kbd>
        </Button>

        {wakeLock.supported && (
          <Button
            variant="ghost"
            className={styles.wake}
            aria-pressed={wakeLock.wanted}
            onClick={wakeLock.toggle}
            title={
              wakeLock.active ? 'La pantalla no se apagará' : 'Evita que la pantalla se apague'
            }
          >
            {wakeLock.active ? <IconCheck /> : <IconScreen />}
            <span className={styles.wakeText}>Pantalla encendida</span>
          </Button>
        )}
      </div>
    </header>
  );
}

/** "● En vivo · hace 2 s". Not a live region: it changes every second and must stay quiet. */
function LiveIndicator({ updatedAt, failing }: { updatedAt: number; failing: boolean }) {
  const now = useNow();
  const seconds = Math.max(0, Math.round((now - updatedAt) / 1000));
  if (!updatedAt) return null;
  return failing ? (
    <p className={styles.live} data-failing>
      <IconWifiOff />
      Sin conexión
    </p>
  ) : (
    <p className={styles.live}>
      <span className={styles.dot} aria-hidden="true" />
      En vivo · hace {seconds} s
    </p>
  );
}
