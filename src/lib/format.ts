// Display formats. Numbers always render in the mono font with tabular-nums (see components).

const money = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** "$62" */
export const formatMoney = (amount: number): string => money.format(amount);

/** "26 g" */
export const formatGrams = (grams: number): string => `${Math.round(grams)} g`;

/** "200 kcal" */
export const formatKcal = (kcal: number): string => `${Math.round(kcal)} kcal`;

/** "06:12" for minutes:seconds; "1:02:03" past an hour. */
export function formatTimer(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/** "650 m" under a kilometer (rounded to 10 m), "3.2 km" above. */
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round((km * 1000) / 10) * 10} m` : `${km.toFixed(1)} km`;
}
