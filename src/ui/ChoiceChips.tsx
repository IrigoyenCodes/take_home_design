import { useId } from 'react';
import styles from './ChoiceChips.module.css';

interface ChoiceChipsProps<T extends string> {
  legend: string;
  /** Hide the legend visually (it stays for screen readers). */
  hideLegend?: boolean;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

/**
 * A single choice shown as chips. Real radio buttons underneath: arrow keys, one tab stop and
 * "1 de 4" come from the browser.
 */
export function ChoiceChips<T extends string>({
  legend,
  hideLegend = false,
  options,
  labels,
  value,
  onChange,
}: ChoiceChipsProps<T>) {
  const name = useId();
  return (
    <fieldset className={styles.group}>
      <legend className={hideLegend ? 'visually-hidden' : styles.legend}>{legend}</legend>
      <div className={styles.chips}>
        {options.map((option) => (
          <label key={option} className={styles.chip}>
            <input
              type="radio"
              className={styles.radio}
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
            />
            {labels[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
