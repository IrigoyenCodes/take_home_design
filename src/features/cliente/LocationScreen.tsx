import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import { resolveCart } from '../../domain/cart';
import type { ResolvedLine } from '../../domain/cart';
import { branchNote } from '../../domain/menu';
import type { LocationId } from '../../domain/types';
import { formatMoney } from '../../lib/format';
import { safeNext } from '../../lib/safeNext';
import { useCart } from '../../stores/cart';
import { useProfile } from '../../stores/profile';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { BranchPicker } from './BranchPicker';
import { ClientHeader } from './ClientHeader';
import { useClientData } from './useClientData';
import styles from './LocationScreen.module.css';

interface PendingSwitch {
  id: LocationId;
  issues: ResolvedLine[];
  total: number;
}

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
  const { locations, menu, menuById, extrasById } = useClientData(current);
  const cartLines = useCart((state) => state.lines);
  const removeFromCart = useCart((state) => state.remove);
  const [picked, setPicked] = useState<LocationId | null>(current);
  const [pending, setPending] = useState<PendingSwitch | null>(null);
  useDocumentTitle('¿Dónde recoges? · Grano');

  const all = locations.data ?? [];
  const selectedId = picked ?? all[0]?.id ?? null;
  const selected = all.find((l) => l.id === selectedId);

  const go = (id: LocationId, remove: ResolvedLine[] = []) => {
    for (const line of remove) removeFromCart(line.key);
    setLocation(id);
    navigate(next);
  };

  // Nothing leaves the cart silently: if something isn't sold there, ask first.
  const confirm = () => {
    if (!selectedId) return;
    if (current && selectedId !== current && cartLines.length > 0) {
      const summary = resolveCart(cartLines, menuById, extrasById, selectedId);
      if (summary.issues.length > 0) {
        setPending({ id: selectedId, issues: summary.issues, total: summary.total });
        return;
      }
    }
    go(selectedId);
  };

  const pendingName = all.find((l) => l.id === pending?.id)?.name ?? '';
  const currentName = all.find((l) => l.id === current)?.name ?? 'tu sucursal';
  const onlyDrinks =
    pending && menu.data ? branchNote(menu.data, pending.id) === 'solo bebidas' : false;

  return (
    <div className={styles.page}>
      <ClientHeader back={current ? { to: next, label: 'Volver' } : undefined} />
      <main className={styles.main}>
        <h1 className={styles.title}>¿Dónde recoges?</h1>

        <BranchPicker value={selectedId} onChange={setPicked} />
      </main>

      <div className={styles.footer}>
        <Button variant="primary" size="lg" block onClick={confirm} disabled={!selected}>
          {selected ? `Ver menú de ${selected.name}` : 'Elige una sucursal'}
        </Button>
      </div>

      <Sheet
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        wide="center"
        title={`¿Cambiar a ${pendingName}?`}
        description={`${onlyDrinks ? 'Ahí solo hay bebidas.' : 'Ahí no hay todo lo de tu pedido.'} Esto saldría de tu pedido:`}
        footer={
          pending && (
            <div className={styles.switchActions}>
              <Button
                variant="primary"
                size="lg"
                block
                onClick={() => go(pending.id, pending.issues)}
              >
                Cambiar y quitar{' '}
                {pending.issues.length === 1
                  ? (pending.issues[0]?.item?.name ?? '1 producto')
                  : `${pending.issues.length} productos`}
              </Button>
              <Button size="lg" block onClick={() => setPending(null)}>
                Quedarme en {currentName}
              </Button>
            </div>
          )
        }
      >
        {pending && (
          <div className={styles.switchBody}>
            <ul className={styles.switchLines}>
              {pending.issues.map((line) => (
                <li key={line.key}>
                  <span>
                    {line.line.qty}× {line.item?.name ?? 'Producto'}
                  </span>
                  <span className={styles.switchPrice}>{formatMoney(line.price)}</span>
                </li>
              ))}
            </ul>
            <p className={styles.switchTotal}>
              Tu pedido quedaría en <strong>{formatMoney(pending.total)}</strong>
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
