import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from 'react';
import styles from './Field.module.css';

interface FieldShellProps {
  label: string;
  hint?: ReactNode;
  /** Shown under the field with role="alert" when set. */
  error?: string;
  count?: { value: number; max: number };
  children: (ids: { id: string; describedBy: string | undefined }) => ReactNode;
}

function FieldShell({ label, hint, error, count, children }: FieldShellProps) {
  const id = useId();
  const hintId = hint || count ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({ id, describedBy })}
      {(hint || count) && (
        <p id={hintId} className={styles.hint}>
          <span>{hint}</span>
          {count && (
            <span className={styles.count}>
              {count.value}/{count.max}
            </span>
          )}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  ref?: Ref<HTMLInputElement>;
  label: string;
  hint?: ReactNode;
  error?: string;
};

/** Labeled input, 16 px so iOS doesn't zoom in. */
export function TextField({ label, hint, error, className, ...props }: TextFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error}>
      {({ id, describedBy }) => (
        <input
          id={id}
          className={[styles.input, className].filter(Boolean).join(' ')}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          {...props}
        />
      )}
    </FieldShell>
  );
}

type TextAreaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & {
  label: string;
  hint?: ReactNode;
  maxLength: number;
  value: string;
};

/** Labeled textarea with a visible "34/120" counter. */
export function TextAreaField({ label, hint, maxLength, value, ...props }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} hint={hint} count={{ value: value.length, max: maxLength }}>
      {({ id, describedBy }) => (
        <textarea
          id={id}
          className={styles.input}
          aria-describedby={describedBy}
          maxLength={maxLength}
          value={value}
          rows={2}
          {...props}
        />
      )}
    </FieldShell>
  );
}
