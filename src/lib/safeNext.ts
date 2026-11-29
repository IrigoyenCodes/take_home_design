/** Only paths inside the app for "?next=": "/menu" is fine; "//other.site" or a full URL are not. */
export function safeNext(value: string | null, fallback: string): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}
