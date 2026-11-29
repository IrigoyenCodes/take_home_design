import { Switch as RadixSwitch } from 'radix-ui';
import type { ComponentProps } from 'react';
import styles from './Switch.module.css';

type SwitchProps = Omit<ComponentProps<typeof RadixSwitch.Root>, 'className'>;

/** 52 × 32 visual, with a 44 px hit area. Pair it with a <label htmlFor>. */
export function Switch(props: SwitchProps) {
  return (
    <RadixSwitch.Root className={styles.root} {...props}>
      <RadixSwitch.Thumb className={styles.thumb} />
    </RadixSwitch.Root>
  );
}
