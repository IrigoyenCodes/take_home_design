import { ButtonLink } from '../ui/Button';
import { Granito } from '../ui/Granito';
import { Wordmark } from '../ui/Wordmark';
import { useDocumentTitle } from './useDocumentTheme';
import styles from './NotFoundScreen.module.css';

export function NotFoundScreen() {
  useDocumentTitle('No encontramos esta página · Grano');
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Wordmark />
      </header>
      <main className={styles.main}>
        <Granito mood={1} size="var(--size-granito-hero)" />
        <h1 className={styles.title}>Esta página no existe</h1>
        <p className={styles.text}>
          Granito tampoco la encontró. Revisa la dirección o vuelve a pedir.
        </p>
        <div className={styles.actions}>
          <ButtonLink to="/" variant="primary" size="lg" block>
            Ir al inicio
          </ButtonLink>
          <ButtonLink to="/menu" variant="ghost" block>
            Ver el menú
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
