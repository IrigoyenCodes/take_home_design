import { Link, useLocation } from 'react-router';
import { IconChevronDown, IconChevronLeft } from '../../ui/icons';
import { Wordmark } from '../../ui/Wordmark';
import styles from './ClientHeader.module.css';

interface ClientHeaderProps {
  /** Branch name; when set, a "Roma Norte ▾" link to change it. */
  locationName?: string;
  /** A "‹ back" link instead of the wordmark. */
  back?: { to: string; label: string };
}

export function ClientHeader({ locationName, back }: ClientHeaderProps) {
  const { pathname } = useLocation();
  return (
    <header className={styles.header}>
      {back ? (
        <Link to={back.to} className={styles.back}>
          <IconChevronLeft />
          {back.label}
        </Link>
      ) : (
        <Link to="/" className={styles.home} aria-label="Grano, ir al inicio">
          <Wordmark />
        </Link>
      )}
      {locationName && (
        <Link
          to={`/sucursal?next=${encodeURIComponent(pathname)}`}
          className={styles.location}
          aria-label={`Recoges en ${locationName}. Cambiar sucursal`}
        >
          {locationName}
          <IconChevronDown />
        </Link>
      )}
    </header>
  );
}
