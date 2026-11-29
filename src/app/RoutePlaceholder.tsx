import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Wordmark } from '../ui/Wordmark';
import styles from './RoutePlaceholder.module.css';

interface RoutePlaceholderProps {
  title: string;
  children: ReactNode;
}

/** Temporary screen for F0: proves routing, tokens and fonts before the real screens land. */
export function RoutePlaceholder({ title, children }: RoutePlaceholderProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Wordmark />
      </header>
      <main className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.description}>{children}</div>
      </main>
      <nav aria-label="Pantallas" className={styles.nav}>
        <ul role="list" className={styles.links}>
          <li>
            <Link className={styles.link} to="/">
              Inicio
            </Link>
          </li>
          <li>
            <Link className={styles.link} to="/pedido/104">
              Pedido #104
            </Link>
          </li>
          <li>
            <Link className={styles.link} to="/barra">
              Barra
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
