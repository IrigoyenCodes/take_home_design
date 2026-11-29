import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { IconClose } from './icons';
import styles from './Sheet.module.css';

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

/** Tapping "Deshacer" on a toast must not close the sheet the action came from. */
function keepOpenForToasts(event: { target: EventTarget | null; preventDefault: () => void }) {
  if (event.target instanceof Element && event.target.closest('[data-toaster]')) {
    event.preventDefault();
  }
}

/**
 * Bottom sheet under 900 px, side panel from the right above it. Radix handles focus trap,
 * Esc, focus return to the trigger and aria-modal; the CSS handles the two shapes.
 */
export function Sheet({ open, onOpenChange, title, description, children }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        {/* Without a description, aria-describedby={undefined} tells Radix it is intentional. */}
        <Dialog.Content
          className={styles.content}
          onInteractOutside={keepOpenForToasts}
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <header className={styles.header}>
            <div className={styles.grabber} aria-hidden="true" />
            <Dialog.Title className={styles.title}>{title}</Dialog.Title>
            {description && (
              <Dialog.Description className={styles.description}>{description}</Dialog.Description>
            )}
            <Dialog.Close className={styles.close} aria-label="Cerrar">
              <IconClose />
            </Dialog.Close>
          </header>
          <div className={styles.body}>{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
