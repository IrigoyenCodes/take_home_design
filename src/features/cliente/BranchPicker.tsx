import { lazy, Suspense, useMemo, useState } from 'react';
import { sortByDistance } from '../../domain/locations';
import { branchNote } from '../../domain/menu';
import type { LocationId } from '../../domain/types';
import { formatDistance } from '../../lib/format';
import { useOnline } from '../../lib/useOnline';
import { Button } from '../../ui/Button';
import { ErrorState } from '../../ui/ErrorState';
import { IconLocate } from '../../ui/icons';
import { Skeleton } from '../../ui/Skeleton';
import { useClientData } from './useClientData';
import styles from './BranchPicker.module.css';

const BranchMap = lazy(() => import('./BranchMap'));

type Geo = { state: 'idle' | 'busy' | 'denied' } | { state: 'ok'; lat: number; lng: number };

interface BranchPickerProps {
  /** The branch shown as selected (the parent decides the default). */
  value: LocationId | null;
  onChange: (id: LocationId) => void;
}

/**
 * Map + "Usar mi ubicación" + the list of radios. The list is the real control: it works
 * without the map, without location permission and without internet for tiles.
 * Used by "¿Dónde recoges?" and by step 3 of the quiz.
 */
export function BranchPicker({ value, onChange }: BranchPickerProps) {
  const { locations, menu } = useClientData(null);
  const online = useOnline();
  const [geo, setGeo] = useState<Geo>({ state: 'idle' });

  const list = useMemo(() => {
    const all = locations.data ?? [];
    return geo.state === 'ok'
      ? sortByDistance(all, geo)
      : all.map((l) => ({ ...l, distanceKm: undefined as number | undefined }));
  }, [locations.data, geo]);

  const locate = () => {
    if (!('geolocation' in navigator)) return setGeo({ state: 'denied' });
    setGeo({ state: 'busy' });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude };
        setGeo({ state: 'ok', ...here });
        // The nearest one becomes the suggestion; the customer can still pick another.
        const nearest = sortByDistance(locations.data ?? [], here)[0];
        if (nearest) onChange(nearest.id);
      },
      () => setGeo({ state: 'denied' }),
      { timeout: 8000, maximumAge: 60_000 },
    );
  };

  return (
    <div className={styles.picker}>
      {online && locations.data && (
        <Suspense fallback={<Skeleton height="var(--height-map)" radius="md" />}>
          <BranchMap
            locations={locations.data}
            selectedId={value}
            onSelect={onChange}
            here={geo.state === 'ok' ? geo : null}
          />
        </Suspense>
      )}

      <div className={styles.locate}>
        <Button block onClick={locate} disabled={geo.state === 'busy'}>
          <IconLocate />
          {geo.state === 'busy' ? 'Buscando…' : 'Usar mi ubicación'}
        </Button>
        {geo.state === 'denied' && (
          <p className={styles.geoNote} role="alert">
            No pudimos ubicarte. Elige tu sucursal de la lista.
          </p>
        )}
      </div>

      {locations.isPending ? (
        <div className={styles.options}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height="var(--target-cta)" radius="md" />
          ))}
        </div>
      ) : locations.isError ? (
        <ErrorState
          title="No pudimos cargar las sucursales"
          detail="Revisa tu conexión."
          onRetry={() => void locations.refetch()}
          retrying={locations.isFetching}
        />
      ) : (
        <fieldset className={styles.options}>
          <legend className="visually-hidden">Sucursales</legend>
          {list.map((location) => (
            <label
              key={location.id}
              className={styles.option}
              data-checked={location.id === value || undefined}
            >
              <input
                type="radio"
                name="sucursal"
                className={styles.radio}
                value={location.id}
                checked={location.id === value}
                onChange={() => onChange(location.id)}
              />
              <span className={styles.optionText}>
                <span className={styles.optionName}>{location.name}</span>
                <span className={styles.optionMeta}>
                  {location.distanceKm !== undefined && `${formatDistance(location.distanceKm)} · `}
                  hasta {location.closes}
                  {menu.data && ` · ${branchNote(menu.data, location.id)}`}
                </span>
                <span className={styles.optionAddress}>{location.address}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}
