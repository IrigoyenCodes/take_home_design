import { motion } from 'motion/react';
import { useLayoutEffect, useState } from 'react';
import type { ResolvedLine } from '../../domain/cart';
import type { ExtrasById, LocationId, MenuById, MenuItem } from '../../domain/types';
import { formatGrams, formatMoney } from '../../lib/format';
import { useCart } from '../../stores/cart';
import { announce } from '../../ui/announce';
import { IconAlert, IconArrowRight } from '../../ui/icons';
import { Sheet } from '../../ui/Sheet';
import { toast } from '../../ui/toast';
import { CartLines, CartTotals, NameField, SubmitBar } from './CartView';
import { useCheckout, useSoldOutWatcher } from './useCheckout';
import styles from './Cart.module.css';

interface CartProps {
  /** ≥ 900 px: fixed panel on the right. Below: bottom bar + sheet. */
  wide: boolean;
  locationId: LocationId;
  locationName: string;
  menu: MenuItem[] | undefined;
  menuById: MenuById;
  extrasById: ExtrasById;
}

export function Cart({ wide, locationId, locationName, menu, menuById, extrasById }: CartProps) {
  const { lines, setQty, remove, replaceItem, add, clear } = useCart();
  const checkout = useCheckout({ lines, locationId, menuById, extrasById, onOrdered: clear });
  const [open, setOpen] = useState(false);
  useSoldOutWatcher(menu, locationId, lines);

  const { summary } = checkout;
  const orderable = summary.lines.some((l) => l.issue === null);

  const removeLine = (resolved: ResolvedLine) => {
    remove(resolved.key);
    const name = resolved.item?.name ?? 'el producto';
    toast(`Quitaste ${name}`, {
      action: { label: 'Deshacer', onAction: () => add(resolved.line) },
    });
  };

  const replaceLine = (resolved: ResolvedLine, item: MenuItem) => {
    replaceItem(resolved.key, item);
    announce(`Cambiamos ${resolved.item?.name ?? 'el producto'} por ${item.name}`);
  };

  const body =
    lines.length === 0 ? (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Tu pedido está vacío</p>
        <p className={styles.emptyText}>Toca + en lo que se te antoje.</p>
      </div>
    ) : (
      <div className={styles.body}>
        <CartLines
          summary={summary}
          menu={menu ?? []}
          locationId={locationId}
          onQty={setQty}
          onRemove={removeLine}
          onReplace={replaceLine}
        />
        {orderable && <CartTotals nutrition={summary.nutrition} />}
        <NameField
          value={checkout.name}
          onChange={checkout.setName}
          error={checkout.nameError}
          inputRef={checkout.nameRef}
        />
        <p className={styles.legend}>Valores aproximados por porción.</p>
      </div>
    );

  const footer =
    lines.length > 0 ? (
      <SubmitBar
        total={summary.total}
        onSubmit={checkout.submit}
        submitting={checkout.submitting}
        blockedReason={checkout.blockedReason}
        submitError={checkout.submitError}
        nameHint={checkout.nameHint}
        nameHintUrgent={checkout.nameHintUrgent}
      />
    ) : undefined;

  if (wide) {
    return (
      <aside className={styles.panel} aria-labelledby="cart-title">
        <header className={styles.panelHeader}>
          <h2 id="cart-title" className={styles.panelTitle}>
            Tu pedido
          </h2>
          <p className={styles.panelLocation}>Recoges en {locationName}</p>
        </header>
        <div className={styles.panelBody}>{body}</div>
        {footer && <div className={styles.panelFooter}>{footer}</div>}
      </aside>
    );
  }

  return (
    <>
      {summary.count > 0 && (
        <CartBar
          count={summary.count}
          protein={summary.nutrition.protein}
          total={summary.total}
          hasIssues={summary.issues.length > 0}
          onOpen={() => setOpen(true)}
        />
      )}
      <Sheet
        open={open && lines.length > 0}
        onOpenChange={setOpen}
        title="Tu pedido"
        description={`Recoges en ${locationName}`}
        footer={footer}
      >
        {body}
      </Sheet>
    </>
  );
}

interface CartBarProps {
  count: number;
  protein: number;
  total: number;
  hasIssues: boolean;
  onOpen: () => void;
}

/** Fixed at the bottom on phones: the protein total is the number this customer is after. */
function CartBar({ count, protein, total, hasIssues, onOpen }: CartBarProps) {
  // Toasts sit above the bar while it is on screen.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--toast-offset', 'calc(var(--target-cta) + var(--space-4))');
    return () => {
      root.style.removeProperty('--toast-offset');
    };
  }, []);

  return (
    <div className={styles.barWrap}>
      <button
        type="button"
        className={styles.bar}
        data-issues={hasIssues || undefined}
        aria-haspopup="dialog"
        onClick={onOpen}
      >
        <span className={styles.barLeft}>
          <motion.span
            key={count}
            className={styles.barCount}
            initial={{ scale: 1.35 }}
            animate={{ scale: 1 }}
          >
            {count}
          </motion.span>
          {hasIssues ? (
            <span className={styles.barIssue}>
              <IconAlert />
              Se acabó algo
            </span>
          ) : (
            <span className={styles.barProtein}>{formatGrams(protein)} proteína</span>
          )}
        </span>
        <span className={styles.barRight}>
          Ver pedido · {formatMoney(total)}
          <IconArrowRight />
        </span>
      </button>
    </div>
  );
}
