import { Link } from 'react-router';
import { resolveCart } from '../../domain/cart';
import { sortFavorites } from '../../domain/favorites';
import { granitoLevel, suggestionsFor, TRAINING_LABEL } from '../../domain/recommend';
import type { Suggestion, Today } from '../../domain/recommend';
import type { CartLine, ExtrasById, LocationId, MenuById, MenuItem } from '../../domain/types';
import { formatGrams, formatKcal, formatMoney } from '../../lib/format';
import { useProfile } from '../../stores/profile';
import { Button } from '../../ui/Button';
import { Granito } from '../../ui/Granito';
import { IconPlus } from '../../ui/icons';
import styles from './ForYou.module.css';

interface ForYouProps {
  today: Today;
  locationId: LocationId;
  menu: readonly MenuItem[];
  menuById: MenuById;
  extrasById: ExtrasById;
  onAdd: (line: CartLine, name: string) => void;
}

/**
 * "Para ti": what reaches your protein today at this branch, big numbers first. The option that
 * falls short says so honestly ("a 2 g de tu meta"). "Lo de siempre" stays 2 taps away.
 */
export function ForYou({ today, locationId, menu, menuById, extrasById, onAdd }: ForYouProps) {
  const level = granitoLevel(today.proteinMin);
  const { picks, near } = suggestionsFor(menu, extrasById, locationId, today, 3);
  const favorites = useProfile((state) => state.favorites);
  const usual = sortFavorites(favorites)[0];
  const usualSummary = usual ? resolveCart(usual.items, menuById, extrasById, locationId) : null;

  const cards: Array<Suggestion & { missing?: number }> = near ? [...picks, near] : picks;
  const add = (s: Suggestion) =>
    onAdd(
      { menuId: s.item.id, qty: 1, extras: s.extras, notes: '' },
      `${s.item.name}${s.extras.length ? ' con scoop' : ''}`,
    );

  return (
    <section className={styles.forYou} aria-labelledby="for-you-title">
      <div className={styles.today}>
        <Granito mood={level.level} size="var(--size-granito-chip)" />
        <p className={styles.todayText}>
          <span className={styles.eyebrow}>
            {TRAINING_LABEL[today.training]} · {today.proteinMin} g o más
          </span>
          <strong className={styles.mood}>¡{level.label}!</strong>
        </p>
        <Link to="/hoy" className={styles.link}>
          Cambiar
        </Link>
      </div>

      <h2 id="for-you-title" className={styles.title}>
        Para ti
        {cards.length > 1 && (
          <span className={styles.swipe} aria-hidden="true">
            desliza →
          </span>
        )}
      </h2>

      {cards.length === 0 ? (
        <p className={styles.none}>
          Nada llega a {today.proteinMin} g en esta sucursal.{' '}
          <Link to="/hoy" className={styles.link}>
            Ajusta tu meta
          </Link>
        </p>
      ) : (
        <ul className={styles.cards} tabIndex={0} aria-labelledby="for-you-title">
          {cards.map((s) => (
            <li key={`${s.item.id}-${s.extras.join()}`} className={styles.card}>
              <p className={styles.big} data-near={s.missing ? true : undefined}>
                <span className={styles.grams}>{formatGrams(s.nutrition.protein)}</span>
                <span>proteína</span>
              </p>
              <p className={styles.name}>
                {s.item.name}
                {s.extras.length > 0 && <span className={styles.scoop}> + scoop</span>}
              </p>
              {s.missing !== undefined && (
                <p className={styles.near}>A {formatGrams(s.missing)} de tu meta</p>
              )}
              <p className={styles.meta}>
                <span>{formatKcal(s.nutrition.kcal)}</span>
                <span>{formatGrams(s.nutrition.sugar)} azúcar</span>
              </p>
              <div className={styles.row}>
                <span className={styles.price}>{formatMoney(s.price)}</span>
                <button
                  type="button"
                  className={styles.add}
                  aria-label={`Agregar ${s.item.name}${s.extras.length ? ' con scoop' : ''}`}
                  onClick={() => add(s)}
                >
                  <IconPlus />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {usual && usualSummary && usualSummary.issues.length === 0 && (
        <div className={styles.usual}>
          <p className={styles.usualText}>
            <span className={styles.eyebrow}>
              Lo de siempre · {formatGrams(usualSummary.nutrition.protein)}
            </span>
            <strong>{usual.name}</strong>
          </p>
          <Button
            variant="ink"
            onClick={() => {
              for (const line of usual.items) {
                onAdd(line, menuById.get(line.menuId)?.name ?? 'Producto');
              }
            }}
          >
            Repetir · {formatMoney(usualSummary.total)}
          </Button>
        </div>
      )}
    </section>
  );
}
