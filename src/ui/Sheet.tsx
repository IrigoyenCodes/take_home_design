import { Dialog } from 'radix-ui';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { IconClose } from './icons';
import styles from './Sheet.module.css';

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Next to the title, e.g. the price of a product. */
  titleAside?: ReactNode;
  /** Stays fixed under the scrolling body: the sheet's main action. */
  footer?: ReactNode;
  /** Above 900 px: a panel from the right (default) or a centered dialog. */
  wide?: 'side' | 'center';
  children: ReactNode;
}

/** Tapping "Deshacer" on a toast must not close the sheet the action came from. */
function keepOpenForToasts(event: { target: EventTarget | null; preventDefault: () => void }) {
  if (event.target instanceof Element && event.target.closest('[data-toaster]')) {
    event.preventDefault();
  }
}

/**
 * Bottom sheet under 900 px; above it, a side panel or a centered dialog. Radix handles focus
 * trap, Esc, focus return to the trigger and aria-modal; the CSS handles the shapes.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  titleAside,
  footer,
  wide = 'side',
  children,
}: SheetProps) {
  // We open sheets from state, not from a Radix Trigger, so Radix doesn't know where focus came
  // from. Remember the element that had it and give focus back there on close.
  const opener = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        {/* Without a description, aria-describedby={undefined} tells Radix it is intentional. */}
        <Dialog.Content
          className={styles.content}
          data-wide={wide}
          onInteractOutside={keepOpenForToasts}
          onOpenAutoFocus={() => {
            opener.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (opener.current?.isConnected) opener.current.focus();
          }}
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <header className={styles.header}>
            <div className={styles.grabber} aria-hidden="true" />
            <div className={styles.titleRow}>
              <Dialog.Title className={styles.title}>{title}</Dialog.Title>
              {titleAside}
            </div>
            {description && (
              <Dialog.Description className={styles.description}>{description}</Dialog.Description>
            )}
            <Dialog.Close className={styles.close} aria-label="Cerrar">
              <IconClose />
            </Dialog.Close>
          </header>
          <div className={styles.body} data-has-footer={footer ? true : undefined}>
            {children}
          </div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
