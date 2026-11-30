import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import { resolveCart } from '../../domain/cart';
import { mostOrderedId, sortFavorites } from '../../domain/favorites';
import type { Favorite } from '../../domain/favorites';
import { granitoLevel, TRAINING_LABEL } from '../../domain/recommend';
import { STATUS_LABEL } from '../../domain/status';
import type { LocationId } from '../../domain/types';
import { useOrder } from '../../queries/orders';
import { useProfile } from '../../stores/profile';
import { ButtonLink } from '../../ui/Button';
import { ErrorState } from '../../ui/ErrorState';
import { Granito } from '../../ui/Granito';
import { IconArrowRight, IconChevronDown, IconUser } from '../../ui/icons';
import { Skeleton } from '../../ui/Skeleton';
import { AccountSheet } from './AccountSheet';
import { FavoriteCard } from './FavoriteCard';
import { OrderFavoriteSheet } from './OrderFavoriteSheet';
import { useClientData } from './useClientData';
import styles from './HomeScreen.module.css';

/**
 * "Tu cuenta": the first thing you see. Three paths on one screen: order a favorite, edit one,
 * or order something new. First visit: a welcome with Granito instead.
 */
export function HomeScreen() {
  const locationId = useProfile((state) => state.locationId);
  return locationId ? <Account locationId={locationId} /> : <Welcome />;
}

function Welcome() {
  useDocumentTitle('Grano · Pide antes de llegar a barra');
  return (
    <div className={styles.page}>
      <main className={styles.welcome}>
        <Granito mood={2} size="var(--size-granito-hero)" />
        <h1 className={styles.welcomeTitle}>Pide antes de llegar a barra</h1>
        <p className={styles.welcomeText}>
          Dinos qué entrenaste y cuánta proteína buscas. Te mostramos lo que te llega, en tu
          sucursal.
        </p>
        <div className={styles.welcomeActions}>
          <ButtonLink to="/hoy" variant="primary" size="lg" block>
            Empezar · 3 preguntas
          </ButtonLink>
          <ButtonLink to="/sucursal?next=/menu" variant="ghost" block>
            Solo quiero ver el menú
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}

function Account({ locationId }: { locationId: LocationId }) {
  const { name, today, favorites, activeOrderId } = useProfile();
  const { menu, menuById, extrasById, location } = useClientData(locationId);
  const [ordering, setOrdering] = useState<Favorite | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const sorted = useMemo(() => sortFavorites(favorites), [favorites]);
  const topId = mostOrderedId(favorites);
  const level = today ? granitoLevel(today.proteinMin) : null;
  useDocumentTitle('Tu cuenta · Grano');

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.avatar} aria-hidden="true">
          {(name.trim()[0] ?? 'G').toLocaleUpperCase('es-MX')}
        </span>
        <div className={styles.hello}>
          <h1 className={styles.helloTitle}>{name ? `Hola, ${name.split(' ')[0]}` : 'Hola'}</h1>
          <Link to="/sucursal?next=/" className={styles.location}>
            Recoges en {location?.name ?? '…'}
            <IconChevronDown />
          </Link>
        </div>
        <button
          type="button"
          className={styles.accountButton}
          aria-label="Tu cuenta"
          aria-haspopup="dialog"
          onClick={() => setAccountOpen(true)}
        >
          <IconUser />
        </button>
      </header>

      <main className={styles.main}>
        {activeOrderId !== null && <ActiveOrderPill id={activeOrderId} />}

        {today && level ? (
          <section className={styles.today} aria-label="Hoy">
            <Granito mood={level.level} size="var(--size-granito-chip)" />
            <p className={styles.todayText}>
              <span className={styles.todayEyebrow}>Hoy</span>
              <strong>
                {TRAINING_LABEL[today.training]} · {today.proteinMin} g o más
              </strong>
            </p>
            <Link to="/hoy" className={styles.link}>
              Cambiar
            </Link>
          </section>
        ) : (
          <section className={styles.today} aria-label="Hoy">
            <Granito mood={1} size="var(--size-granito-chip)" />
            <p className={styles.todayText}>
              <strong>¿Qué entrenaste hoy?</strong>
              <span className={styles.todayHint}>Te decimos qué llega a tu proteína</span>
            </p>
            <Link to="/hoy" className={styles.link}>
              Empezar
            </Link>
          </section>
        )}

        <section aria-labelledby="favorites-title" className={styles.favorites}>
          <h2 id="favorites-title" className={styles.sectionTitle}>
            Tus favoritos
            {favorites.length > 0 && <span className={styles.count}>{favorites.length}</span>}
          </h2>

          {favorites.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Aquí van a vivir tus favoritos</p>
              <p className={styles.emptyText}>
                Pide algo y guárdalo con un nombre, como “Post-pierna”. La próxima vez lo pides en 2
                toques.
              </p>
            </div>
          ) : menu.isPending ? (
            <div className={styles.cards}>
              {sorted.map((f) => (
                <Skeleton key={f.id} height="var(--size-card-skeleton)" radius="md" />
              ))}
            </div>
          ) : !menu.data ? (
            <ErrorState
              title="No pudimos cargar el menú"
              detail="Tus favoritos siguen aquí. Revisa tu conexión."
              onRetry={() => void menu.refetch()}
              retrying={menu.isFetching}
            />
          ) : (
            <div className={styles.cards}>
              {sorted.map((favorite) => (
                <FavoriteCard
                  key={favorite.id}
                  favorite={favorite}
                  top={favorite.id === topId}
                  summary={resolveCart(favorite.items, menuById, extrasById, locationId)}
                  onOrder={(f) => {
                    setOrdering(f);
                    setOrderOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </section>
        <div className={styles.footer}>
          <ButtonLink to="/menu" variant="ink" size="lg" block className={styles.newOrder}>
            Pedir algo nuevo
            <IconArrowRight />
          </ButtonLink>
        </div>
      </main>

      {ordering && (
        <OrderFavoriteSheet
          key={ordering.id}
          favorite={ordering}
          open={orderOpen}
          onOpenChange={setOrderOpen}
          locationId={locationId}
          locationName={location?.name ?? 'tu sucursal'}
          menuById={menuById}
          extrasById={extrasById}
        />
      )}
      <AccountSheet open={accountOpen} onOpenChange={setAccountOpen} />
    </div>
  );
}

/** "Tu pedido #104 · Preparando →" while there is one in progress. */
function ActiveOrderPill({ id }: { id: number }) {
  const order = useOrder(id);
  if (!order.data || order.data.status === 'entregado') return null;
  const ready = order.data.status === 'listo';
  return (
    <Link to={`/pedido/${id}`} className={styles.pill} data-ready={ready || undefined}>
      <span className={styles.pillDot} aria-hidden="true" />
      Tu pedido <span className={styles.pillNumber}>#{id}</span> ·{' '}
      {ready ? '¡Listo! Pasa a barra' : STATUS_LABEL[order.data.status]}
      <IconArrowRight />
    </Link>
  );
}
