// Motion values for JS animations (Motion), read from tokens.css so durations and easings
// keep a single source of truth. Fallbacks only apply outside the browser (tests).

type Bezier = [number, number, number, number];

function cssVar(name: string): string {
  if (typeof document === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function seconds(name: string, fallback: number): number {
  const value = Number.parseFloat(cssVar(name));
  return Number.isFinite(value) ? value / 1000 : fallback;
}

function bezier(name: string, fallback: Bezier): Bezier {
  const match = /cubic-bezier\(([^)]+)\)/.exec(cssVar(name));
  const parts = match?.[1]?.split(',').map((n) => Number.parseFloat(n));
  return parts?.length === 4 && parts.every(Number.isFinite) ? (parts as Bezier) : fallback;
}

let cache: { fast: number; base: number; slow: number; easeOut: Bezier } | undefined;

export function motionTokens() {
  cache ??= {
    fast: seconds('--dur-fast', 0.12),
    base: seconds('--dur-base', 0.2),
    slow: seconds('--dur-slow', 0.32),
    easeOut: bezier('--ease-out', [0.22, 1, 0.36, 1]),
  };
  return cache;
}
