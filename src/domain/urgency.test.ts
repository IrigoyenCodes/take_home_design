import { describe, expect, it } from 'vitest';
import {
  isNew,
  minutesSince,
  NEW_BADGE_MS,
  orderAgeMin,
  urgencyOf,
  URGENCY_LABEL,
  waitingMin,
} from './urgency';

const NOW = Date.parse('2026-11-24T09:15:00Z');

describe('urgency', () => {
  it('uses the 5 and 10 minute thresholds', () => {
    expect(urgencyOf(4.99)).toBe('normal');
    expect(urgencyOf(5)).toBe('tarde');
    expect(urgencyOf(9.99)).toBe('tarde');
    expect(urgencyOf(10)).toBe('atrasado');
  });

  it('labels urgent states and leaves normal unlabeled', () => {
    expect(URGENCY_LABEL.normal).toBeNull();
    expect(URGENCY_LABEL.atrasado).toBe('Atrasado');
  });

  it('never returns negative minutes (clock skew between devices)', () => {
    expect(minutesSince('2026-11-24T09:16:00Z', NOW)).toBe(0);
  });

  it('measures age from creation and waiting time from the last status change', () => {
    const order = { createdAt: '2026-11-24T09:01:00Z', statusChangedAt: '2026-11-24T09:11:00Z' };
    expect(orderAgeMin(order, NOW)).toBe(14);
    expect(waitingMin(order, NOW)).toBe(4);
    expect(waitingMin({ createdAt: order.createdAt }, NOW)).toBe(14);
  });

  it('wears the "Nuevo" badge for the first 10 seconds only', () => {
    const at = (ms: number) => ({ createdAt: new Date(NOW - ms).toISOString() });
    expect(isNew(at(0), NOW)).toBe(true);
    expect(isNew(at(NEW_BADGE_MS - 1), NOW)).toBe(true);
    expect(isNew(at(NEW_BADGE_MS), NOW)).toBe(false);
  });
});
