import { Link } from 'react-router';
import type { CartSummary } from '../../domain/cart';
import type { Favorite } from '../../domain/favorites';
import { formatGrams, formatKcal, formatMoney } from '../../lib/format';
import { Button, ButtonLink } from '../../ui/Button';
import { IconSoldOut } from '../../ui/icons';
import styles from './FavoriteCard.module.css';

interface FavoriteCardProps {
  favorite: Favorite;
  summary: CartSummary;
  top: boolean;
  onOrder: (favorite: Favorite) => void;
}

/**
 * Two paths from one card: "Pedir" (2nd tap confirms in a sheet) or "Editar". If something ran
 * out or doesn't exist at this branch, the card says so before you touch it.
 */
export function FavoriteCard({ favorite, summary, top, onOrder }: FavoriteCardProps) {
  const titleId = `fav-${favorite.id}`;
  const problem = summary.issues[0];
  const names = summary.lines.map(
    (l) => `${l.line.qty > 1 ? `${l.line.qty}× ` : ''}${l.item?.name ?? 'Producto'}`,
  );

  return (
    <article className={styles.card} data-top={top || undefined} aria-labelledby={titleId}>
      <div className={styles.head}>
        <h3 id={titleId} className={styles.name}>
          {favorite.name}
        </h3>
        {top && <span className={styles.badge}>El que más pides</span>}
      </div>

      <p className={styles.items}>
        {summary.lines.map((l, index) => (
          <span key={l.key}>
            {index > 0 && <span aria-hidden="true"> · </span>}
            {names[index]}
            {l.line.extras.includes('scoop') && <span className={styles.scoop}> + scoop</span>}
          </span>
        ))}
      </p>

      {problem ? (
        <p className={styles.problem}>
          <IconSoldOut />
          {problem.issue === 'sold-out'
            ? `Hoy se acabó: ${problem.item?.name ?? 'un producto'}`
            : `No hay ${problem.item?.name ?? 'un producto'} en esta sucursal`}
        </p>
      ) : (
        <p className={styles.nutrition}>
          <strong className={styles.protein}>
            {formatGrams(summary.nutrition.protein)} proteína
          </strong>
          {' · '}
          {formatKcal(summary.nutrition.kcal)}
        </p>
      )}

      <div className={styles.actions}>
        {problem ? (
          <ButtonLink to={`/favoritos/${favorite.id}`} variant="primary" block>
            Revisar y pedir
          </ButtonLink>
        ) : (
          <>
            <Link to={`/favoritos/${favorite.id}`} className={styles.edit}>
              Editar<span className="visually-hidden"> {favorite.name}</span>
            </Link>
            <Button
              variant={top ? 'primary' : 'ink'}
              block
              onClick={() => onOrder(favorite)}
              aria-haspopup="dialog"
            >
              Pedir · {formatMoney(summary.total)}
              <span className="visually-hidden"> {favorite.name}</span>
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
