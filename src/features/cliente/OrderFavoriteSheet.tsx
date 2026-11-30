import { useState } from 'react';
import { Link } from 'react-router';
import type { Favorite } from '../../domain/favorites';
import type { ExtrasById, LocationId, MenuById } from '../../domain/types';
import { formatGrams, formatMoney } from '../../lib/format';
import { Sheet } from '../../ui/Sheet';
import { CartTotals, NameField, SubmitBar } from './CartView';
import { useCheckout } from './useCheckout';
import styles from './OrderFavoriteSheet.module.css';

interface OrderFavoriteSheetProps {
  favorite: Favorite;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: LocationId;
  locationName: string;
  menuById: MenuById;
  extrasById: ExtrasById;
}

/** Second tap: the lines, the protein total, where and for whom, then "Pedir". */
export function OrderFavoriteSheet({
  favorite,
  open,
  onOpenChange,
  locationId,
  locationName,
  menuById,
  extrasById,
}: OrderFavoriteSheetProps) {
  const checkout = useCheckout({ lines: favorite.items, locationId, menuById, extrasById });
  const [editingName, setEditingName] = useState(!checkout.name);
  const { summary } = checkout;

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      wide="center"
      title={favorite.name}
      titleAside={
        <Link to={`/favoritos/${favorite.id}`} className={styles.link}>
          Editar
        </Link>
      }
      footer={
        <SubmitBar
          total={summary.total}
          onSubmit={checkout.submit}
          submitting={checkout.submitting}
          blockedReason={checkout.blockedReason}
          submitError={checkout.submitError}
          nameHint={checkout.nameHint}
          nameHintUrgent={checkout.nameHintUrgent}
        />
      }
    >
      <div className={styles.body}>
        <ul className={styles.lines}>
          {summary.lines.map((l) => (
            <li key={l.key} className={styles.line}>
              <span>
                <span className={styles.lineName}>
                  {l.line.qty}× {l.item?.name ?? 'Producto'}
                  {l.line.extras.includes('scoop') && (
                    <span className={styles.scoop}> + scoop</span>
                  )}
                </span>
                <span className={styles.lineProtein}>
                  {l.issue ? 'Se acabó por hoy' : `${formatGrams(l.nutrition.protein)} proteína`}
                </span>
              </span>
              <span className={styles.price}>{l.issue ? '—' : formatMoney(l.price)}</span>
            </li>
          ))}
        </ul>

        <CartTotals nutrition={summary.nutrition} />

        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>Recoges en</dt>
            <dd>
              <strong>{locationName}</strong>
              <Link to="/sucursal?next=/" className={styles.link}>
                Cambiar
              </Link>
            </dd>
          </div>
          {!editingName && (
            <div className={styles.fact}>
              <dt>A nombre de</dt>
              <dd>
                <strong>{checkout.name}</strong>
                <button type="button" className={styles.link} onClick={() => setEditingName(true)}>
                  Cambiar
                </button>
              </dd>
            </div>
          )}
        </dl>
        {editingName && (
          <NameField
            value={checkout.name}
            onChange={checkout.setName}
            error={checkout.nameError}
            inputRef={checkout.nameRef}
          />
        )}
      </div>
    </Sheet>
  );
}
