import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { motionTokens } from '../lib/motion';
import { IconAlert, IconClose, IconUndo } from './icons';
import { TOAST_MS, useToasts } from './toast';
import type { Toast } from './toast';
import styles from './Toaster.module.css';

/**
 * Mounted once in App. Bottom of the screen, above the safe area.
 *
 * aria-live="off" is not a second live region (the global LiveRegion announces); it keeps the
 * toasts out of the aria-hidden that modal sheets put on the rest of the page, so "Deshacer"
 * stays reachable while the availability sheet is open.
 */
export function Toaster() {
  const toasts = useToasts((state) => state.toasts);
  return (
    <section className={styles.viewport} aria-label="Avisos" aria-live="off" data-toaster>
      <ol className={styles.list}>
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useToasts((state) => state.dismiss);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(TOAST_MS);
  const { base, easeOut } = motionTokens();

  // Pauses while the pointer or focus is on the toast, so it never vanishes mid-reach.
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = setTimeout(() => dismiss(toast.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [paused, dismiss, toast.id]);

  return (
    <motion.li
      layout
      className={styles.toast}
      data-tone={toast.tone}
      role={toast.tone === 'error' ? 'alert' : undefined}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: base } }}
      transition={{ duration: base, ease: easeOut }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {toast.tone === 'error' && <IconAlert className={styles.icon} />}
      <p className={styles.message}>{toast.message}</p>
      {toast.action && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            toast.action?.onAction();
            dismiss(toast.id);
          }}
        >
          <IconUndo />
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        className={styles.close}
        aria-label="Cerrar aviso"
        onClick={() => dismiss(toast.id)}
      >
        <IconClose />
      </button>
    </motion.li>
  );
}
