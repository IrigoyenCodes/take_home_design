import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDocumentTitle } from '../../app/useDocumentTheme';
import { sameItems } from '../../domain/favorites';
import { lineNutrition, sumNutrition } from '../../domain/nutrition';
import { ordersAhead } from '../../domain/queue';
import { CUSTOMER_MESSAGE, QUEUE_COLUMNS, STATUS_LABEL } from '../../domain/status';
import type { CartLine, Order } from '../../domain/types';
import { ApiError } from '../../lib/api';
import { playChime, unlockSound } from '../../lib/chime';
import { formatGrams } from '../../lib/format';
import { useOrder, useOrdersAt } from '../../queries/orders';
import { useCart } from '../../stores/cart';
import { useProfile } from '../../stores/profile';
import { announce } from '../../ui/announce';
import { Button, ButtonLink } from '../../ui/Button';
import { ErrorState } from '../../ui/ErrorState';
import { IconBell, IconCheck, IconHeart } from '../../ui/icons';
import { Notice } from '../../ui/Notice';
import { Skeleton } from '../../ui/Skeleton';
import { Switch } from '../../ui/Switch';
import { ClientHeader } from './ClientHeader';
import { SaveFavoriteSheet } from './SaveFavoriteSheet';
import { useClientData } from './useClientData';
import styles from './TrackingScreen.module.css';

export function TrackingScreen() {
  const { id = '' } = useParams();
  const order = useOrder(Number(id));
  const data = order.data;
  useDocumentTitle(
    data?.status === 'listo'
      ? `¡Listo! #${data.id} · Grano`
      : data
        ? `#${data.id} · ${STATUS_LABEL[data.status]} · Grano`
        : `Pedido #${id} · Grano`,
  );
  const notFound =
    !Number.isInteger(Number(id)) ||
    Number(id) <= 0 ||
    (order.error instanceof ApiError && order.error.status === 404);

  if (notFound) {
    return (
      <div className={styles.page}>
        <ClientHeader />
        <main className={styles.center}>
          <h1 className={styles.notFound}>No encontramos ese pedido</h1>
          <p className={styles.muted}>Revisa el número o pide algo desde el inicio.</p>
          <ButtonLink to="/" variant="primary" size="lg">
            Ir al inicio
          </ButtonLink>
        </main>
      </div>
    );
  }

  if (!order.data) {
    return (
      <div className={styles.page}>
        <ClientHeader />
        <main className={styles.main} aria-busy={order.isPending}>
          {order.isPending ? (
            <div className={styles.skeleton}>
              <p className="visually-hidden">Cargando tu pedido…</p>
              <Skeleton height="var(--text-12)" width="30%" />
              <Skeleton height="var(--text-display)" width="70%" radius="md" />
              <Skeleton height="var(--text-24)" width="60%" />
              <Skeleton height="var(--target-cta)" radius="md" />
            </div>
          ) : (
            <ErrorState
              title="No pudimos cargar tu pedido"
              detail="Revisa tu conexión. Tu pedido sigue en barra."
              onRetry={() => void order.refetch()}
              retrying={order.isFetching}
            />
          )}
        </main>
      </div>
    );
  }

  return <Tracking order={order.data} stale={order.isError} />;
}

const toLines = (order: Order): CartLine[] =>
  order.items.map((item) => ({ ...item, extras: item.extras ?? [] }));

function Tracking({ order, stale }: { order: Order; stale: boolean }) {
  const navigate = useNavigate();
  const { menuById, extrasById, location } = useClientData(order.locationId);
  const queue = useOrdersAt(order.locationId);
  const favorites = useProfile((state) => state.favorites);
  const activeOrderId = useProfile((state) => state.activeOrderId);
  const clearActiveOrder = useProfile((state) => state.clearActiveOrder);
  const hasLocation = useProfile((state) => state.locationId !== null);
  const setLocation = useProfile((state) => state.setLocation);
  const loadCart = useCart((state) => state.load);
  const soundOn = useProfile((state) => state.soundOn);
  const setSoundOn = useProfile((state) => state.setSoundOn);
  const [saveOpen, setSaveOpen] = useState(false);

  const { status } = order;
  const ready = status === 'listo';
  const delivered = status === 'entregado';
  const lines = useMemo(() => toLines(order), [order]);
  const saved = favorites.find((f) => sameItems(f.items, lines));
  const ahead = queue.data ? ordersAhead(queue.data, order) : null;
  const firstName = order.customer.split(' ')[0] ?? order.customer;

  const protein = sumNutrition(
    lines.flatMap((line) => {
      const item = menuById.get(line.menuId);
      return item ? [lineNutrition(item, line, extrasById)] : [];
    }),
  ).protein;

  // Status changes are announced and, on "listo", the phone buzzes once (where it can).
  const previous = useRef(status);
  useEffect(() => {
    if (previous.current === status) return;
    previous.current = status;
    announce(
      status === 'listo'
        ? `¡Listo, ${firstName}! Pasa a barra y di ${order.id}`
        : CUSTOMER_MESSAGE[status],
    );
    if (status === 'listo') {
      navigator.vibrate?.([200, 100, 200]);
      if (soundOn) playChime();
    }
  }, [status, firstName, order.id, soundOn]);

  useEffect(() => {
    if (delivered && activeOrderId === order.id) clearActiveOrder();
  }, [delivered, activeOrderId, order.id, clearActiveOrder]);

  const orderAgain = () => {
    if (!hasLocation) setLocation(order.locationId);
    loadCart(lines);
    navigate('/menu');
  };

  const stepIndex = QUEUE_COLUMNS.findIndex((step) => step === status);

  return (
    <div className={styles.page} data-celebrate={ready || undefined}>
      <ClientHeader />
      <main className={styles.main}>
        {stale && (
          <Notice tone="offline">
            <p>
              <strong>Sin conexión · reintentando.</strong> Te mostramos lo último que sabemos.
            </p>
          </Notice>
        )}

        <motion.div
          key={ready ? 'ready' : 'waiting'}
          className={styles.hero}
          initial={ready ? { opacity: 0, scale: 0.96 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.35 }}
        >
          <p className={styles.eyebrow}>Tu pedido</p>
          <h1 className={styles.number}>
            <span className="visually-hidden">Pedido </span>#{order.id}
          </h1>
          {ready ? (
            <>
              <p className={styles.headline}>¡Listo, {firstName}!</p>
              <p className={styles.sub}>
                Pasa a barra{location && ` en ${location.name}`} y di <strong>#{order.id}</strong>
              </p>
            </>
          ) : (
            <>
              <p className={styles.headline}>{CUSTOMER_MESSAGE[status]}</p>
              {!delivered && ahead !== null && (
                <p className={styles.sub}>
                  {ahead === 0
                    ? status === 'recibido'
                      ? 'Eres el siguiente'
                      : 'Ya casi'
                    : `Hay ${ahead} ${ahead === 1 ? 'pedido' : 'pedidos'} antes del tuyo`}
                </p>
              )}
              <p className={styles.customer}>
                A nombre de {order.customer}
                {location && ` · Recoges en ${location.name}`}
              </p>
            </>
          )}
        </motion.div>

        {!delivered && (
          <ol className={styles.steps} aria-label="Estado del pedido">
            {QUEUE_COLUMNS.map((step, index) => {
              const state = index < stepIndex ? 'done' : index === stepIndex ? 'current' : 'todo';
              return (
                <li
                  key={step}
                  className={styles.step}
                  data-state={state}
                  aria-current={state === 'current' ? 'step' : undefined}
                >
                  <span className={styles.stepDot} aria-hidden="true">
                    {state === 'done' || (state === 'current' && ready) ? <IconCheck /> : index + 1}
                  </span>
                  <span className={styles.stepLabel}>
                    {STATUS_LABEL[step]}
                    {state === 'done' && <span className="visually-hidden"> (hecho)</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {!ready && !delivered && (
          <div className={styles.sound}>
            <IconBell className={styles.soundIcon} />
            <label htmlFor="sound-on" className={styles.soundLabel}>
              Avisarme con sonido
              <span className={styles.soundHint}>Suena cuando tu pedido esté listo</span>
            </label>
            <Switch
              id="sound-on"
              checked={soundOn}
              onCheckedChange={(on) => {
                setSoundOn(on);
                // Turning it on is a tap: unlock and let them hear what it sounds like.
                if (on) {
                  unlockSound();
                  playChime();
                }
              }}
            />
          </div>
        )}

        <section className={styles.summary} aria-labelledby="summary-title">
          <h2 id="summary-title" className={styles.summaryTitle}>
            Lo que pediste
          </h2>
          <ul className={styles.items}>
            {order.items.map((item, index) => (
              <li key={`${item.menuId}-${index}`}>
                <span className={styles.qty}>{item.qty}×</span>{' '}
                {menuById.get(item.menuId)?.name ??
                  (menuById.size === 0 ? (
                    <Skeleton width="var(--width-menu)" height="var(--text-16)" inline />
                  ) : (
                    'Producto que ya no está'
                  ))}
                {item.extras?.includes('scoop') && <span className={styles.scoop}> + scoop</span>}
                {item.notes && <span className={styles.note}> · “{item.notes}”</span>}
              </li>
            ))}
          </ul>
          {protein > 0 && (
            <p className={styles.protein}>
              Suma <strong>{formatGrams(protein)} de proteína</strong>
            </p>
          )}
        </section>

        <div className={styles.actions}>
          {saved ? (
            <p className={styles.saved}>
              <IconHeart />
              Está en tus favoritos como “{saved.name}”
            </p>
          ) : (
            <div className={styles.saveCard}>
              <p className={styles.saveTitle}>¿Lo guardamos como favorito?</p>
              <p className={styles.muted}>La próxima vez lo pides en 2 toques desde el inicio.</p>
              <Button onClick={() => setSaveOpen(true)} aria-haspopup="dialog">
                <IconHeart />
                Guardar como favorito
              </Button>
            </div>
          )}
          {delivered ? (
            <Button variant="primary" size="lg" block onClick={orderAgain}>
              Pedir otra vez
            </Button>
          ) : (
            <ButtonLink to="/" block>
              Ir al inicio
            </ButtonLink>
          )}
        </div>
      </main>

      <SaveFavoriteSheet open={saveOpen} onOpenChange={setSaveOpen} lines={lines} />
    </div>
  );
}
