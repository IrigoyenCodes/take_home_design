import styles from './Stepper.module.css';

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  /** What is being counted, for the button names: "Quitar uno de Flat white". */
  label: string;
  min?: number;
  max?: number;
}

/** − 1 + with 44 px buttons. At the minimum, "−" is disabled (removing is a separate action). */
export function Stepper({ value, onChange, label, min = 1, max = 20 }: StepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-label={`Cantidad de ${label}`}>
      <button
        type="button"
        className={styles.button}
        aria-label={`Quitar uno de ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output className={styles.value} aria-live="off">
        {value}
      </output>
      <button
        type="button"
        className={styles.button}
        aria-label={`Agregar uno de ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
