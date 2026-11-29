import { useAnnouncer } from './announce';

/** Mounted once in App. Everything that needs announcing goes through announce(). */
export function LiveRegion() {
  const { message, key } = useAnnouncer();
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
      <span key={key}>{message}</span>
    </div>
  );
}
