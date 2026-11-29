import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { sortByDistance } from '../../domain/locations';
import { branchNote } from '../../domain/menu';
import type { LocationId } from '../../domain/types';
import { formatDistance } from '../../lib/format';
import { safeNext } from '../../lib/safeNext';
import { useProfile } from '../../stores/profile';
import { Button } from '../../ui/Button';
import { ErrorState } from '../../ui/ErrorState';
import { IconLocate } from '../../ui/icons';
import { Skeleton } from '../../ui/Skeleton';
import { ClientHeader } from './ClientHeader';
import { useClientData } from './useClientData';
import styles from './LocationScreen.module.css';

type Geo = { state: 'idle' | 'busy' | 'denied' } | { state: 'ok'; lat: number; lng: number };

/**
 * "¿Dónde recoges?". The list of radios is the real control (it works without the map and
 * without internet for tiles); the map is a visual complement.
 */
export function LocationScreen() {
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'), '/menu');
  const navigate = useNavigate();
  const current = useProfile((state) => state.locationId);
  const setLocation = useProfile((state) => state.setLocation);
  const { locations, menu } = useClientData(current);
  const [picked, setPicked] = useState<LocationId | null>(current);
  const [geo, setGeo] = useState<Geo>({ state: 'idle' });

  const list = useMemo(() => {
    const all = locations.data ?? [];
    return geo.state === 'ok'
      ? sortByDistance(all, geo)
      : all.map((l) => ({ ...l, distanceKm: undefined as number | undefined }));
  }, [locations.data, geo]);

  const selectedId = picked ?? list[0]?.id ?? null;
  const selected = list.find((l) => l.id === selectedId);

  const locate = () => {
    if (!('geolocation' in navigator)) return setGeo({ state: 'denied' });
    setGeo({ state: 'busy' });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setGeo({ state: 'ok', lat: coords.latitude, lng: coords.longitude }),
      () => setGeo({ state: 'denied' }),
      { timeout: 8000, maximumAge: 60_000 },
    );
  };

  const confirm = () => {
    if (!selectedId) return;
    setLocation(selectedId);
    navigate(next);
  };

  return (
    <div className={styles.page}>
      <ClientHeader back={current ? { to: next, label: 'Volver' } : undefined} />
      <main className={styles.main}>
        <h1 className={styles.title}>¿Dónde recoges?</h1>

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
                data-checked={location.id === selectedId || undefined}
              >
                <input
                  type="radio"
                  name="sucursal"
                  className={styles.radio}
                  value={location.id}
                  checked={location.id === selectedId}
                  onChange={() => setPicked(location.id)}
                />
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{location.name}</span>
                  <span className={styles.optionMeta}>
                    {location.distanceKm !== undefined &&
                      `${formatDistance(location.distanceKm)} · `}
                    hasta {location.closes}
                    {menu.data && ` · ${branchNote(menu.data, location.id)}`}
                  </span>
                  <span className={styles.optionAddress}>{location.address}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
      </main>

      <div className={styles.footer}>
        <Button variant="primary" size="lg" block onClick={confirm} disabled={!selected}>
          {selected ? `Ver menú de ${selected.name}` : 'Elige una sucursal'}
        </Button>
      </div>
    </div>
  );
}
