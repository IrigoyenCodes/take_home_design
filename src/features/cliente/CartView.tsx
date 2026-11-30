import type { Ref } from 'react';
import { replacementFor } from '../../domain/cart';
import type { CartSummary, ResolvedLine } from '../../domain/cart';
import type { LocationId, MenuItem, Nutrition } from '../../domain/types';
import { formatGrams, formatKcal, formatMoney } from '../../lib/format';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/Field';
import { IconAlert, IconSoldOut, IconSwap, IconTrash } from '../../ui/icons';
import { Stepper } from '../../ui/Stepper';
import styles from './CartView.module.css';

interface CartLinesProps {
  summary: CartSummary;
  menu: readonly MenuItem[];
  locationId: LocationId;
  onQty: (key: string, qty: number) => void;
  onRemove: (line: ResolvedLine) => void;
  onReplace: (line: ResolvedLine, item: MenuItem) => void;
}

/** The lines, with what ran out marked in place and two ways out: "Cambiar por…" or "Quitar". */
export function CartLines({
  summary,
  menu,
  locationId,
  onQty,
  onRemove,
  onReplace,
}: CartLinesProps) {
  return (
    <ul className={styles.lines}>
      {summary.lines.map((resolved) => {
        const { line, item, issue } = resolved;
        const name = item?.name ?? 'Producto que ya no está';
        const swap = issue && item ? replacementFor(item, menu, locationId) : undefined;
        return (
          <li key={resolved.key} className={styles.line} data-issue={issue ?? undefined}>
            <div className={styles.lineTop}>
              <p className={styles.lineName}>
                {name}
                {line.extras.includes('scoop') && <span className={styles.scoop}> + scoop</span>}
              </p>
              <span className={styles.linePrice}>{issue ? '—' : formatMoney(resolved.price)}</span>
            </div>
            {issue ? (
              <div className={styles.issue}>
                <p className={styles.issueText}>
                  <IconSoldOut />
                  {issue === 'sold-out' ? 'Se acabó por hoy.' : 'No hay en esta sucursal.'}
                  {swap && ` ¿Lo cambiamos por ${swap.name}?`}
                </p>
                <div className={styles.issueActions}>
                  {swap && (
                    <Button variant="primary" onClick={() => onReplace(resolved, swap)}>
                      <IconSwap />
                      Cambiar
                    </Button>
                  )}
                  <Button onClick={() => onRemove(resolved)}>
                    <IconTrash />
                    Quitar
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className={styles.lineMeta}>
                  <span className={styles.protein}>
                    {formatGrams(resolved.nutrition.protein)} proteína
                  </span>
                  {line.notes && <span className={styles.note}> · “{line.notes}”</span>}
                </p>
                <div className={styles.lineActions}>
                  <Stepper
                    value={line.qty}
                    onChange={(qty) => onQty(resolved.key, qty)}
                    label={name}
                  />
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() => onRemove(resolved)}
                    aria-label={`Quitar ${name}`}
                  >
                    <IconTrash />
                  </button>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "Tu pedido suma 51 g de proteína", before the name and the button: the number they came for. */
export function CartTotals({ nutrition }: { nutrition: Nutrition }) {
  return (
    <div className={styles.totals}>
      <p className={styles.totalsLabel}>Tu pedido suma</p>
      <p className={styles.totalsProtein}>
        {formatGrams(nutrition.protein)}
        <span className={styles.totalsUnit}> de proteína</span>
      </p>
      <p className={styles.totalsRest}>
        {formatKcal(nutrition.kcal)} · {formatGrams(nutrition.sugar)} azúcar
      </p>
    </div>
  );
}

interface NameFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
}

export function NameField({ value, onChange, error, inputRef }: NameFieldProps) {
  return (
    <TextField
      ref={inputRef}
      label="¿A nombre de quién?"
      hint="Así te llamamos en barra. Lo recordamos en este celular."
      autoComplete="given-name"
      enterKeyHint="done"
      value={value}
      error={error}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

interface SubmitBarProps {
  total: number;
  onSubmit: () => void;
  submitting: boolean;
  blockedReason?: string;
  submitError?: string;
  /** "Falta tu nombre para pedir": the button stays usable and takes you to the field. */
  nameHint?: string;
  nameHintUrgent?: boolean;
}

/** The main action, with the reason right above it when it can't be used. */
export function SubmitBar({
  total,
  onSubmit,
  submitting,
  blockedReason,
  submitError,
  nameHint,
  nameHintUrgent = false,
}: SubmitBarProps) {
  const hint = blockedReason ? undefined : nameHint;
  return (
    <div className={styles.submit}>
      {submitError && (
        <p role="alert" className={styles.submitError}>
          {submitError}
        </p>
      )}
      {blockedReason && (
        <p id="checkout-blocked" className={styles.blocked}>
          {blockedReason}
        </p>
      )}
      {hint && (
        <p id="checkout-name" className={styles.blocked} data-urgent={nameHintUrgent || undefined}>
          {nameHintUrgent && <IconAlert />}
          {hint}
        </p>
      )}
      <Button
        variant="primary"
        size="lg"
        block
        onClick={onSubmit}
        disabled={Boolean(blockedReason) || submitting}
        aria-describedby={blockedReason ? 'checkout-blocked' : hint ? 'checkout-name' : undefined}
      >
        {submitting ? 'Enviando…' : `Pedir · ${formatMoney(total)}`}
      </Button>
    </div>
  );
}
