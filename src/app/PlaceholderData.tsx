import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useNow } from '../lib/useNow';
import styles from './PlaceholderData.module.css';

interface PlaceholderDataProps<T> {
  query: UseQueryResult<T>;
  errorText: string;
  children: (data: T) => ReactNode;
}

/**
 * Temporary (F2): shows live data, its loading and error states, and how long ago it refreshed,
 * so polling is visible before the real screens exist.
 */
export function PlaceholderData<T>({ query, errorText, children }: PlaceholderDataProps<T>) {
  const now = useNow();

  if (query.isPending) return <p className={styles.status}>Cargando…</p>;

  if (query.isError && query.data === undefined) {
    return (
      <div role="alert" className={styles.error}>
        <p>{errorText}</p>
        <button type="button" className={styles.retry} onClick={() => void query.refetch()}>
          Reintentar
        </button>
      </div>
    );
  }

  const seconds = Math.max(0, Math.round((now - query.dataUpdatedAt) / 1000));
  return (
    <div className={styles.data}>
      {query.data !== undefined && children(query.data)}
      <p className={styles.status}>
        {query.isError ? 'Sin conexión · reintentando · ' : ''}
        Actualizado hace <span className={styles.number}>{seconds} s</span>
      </p>
    </div>
  );
}
