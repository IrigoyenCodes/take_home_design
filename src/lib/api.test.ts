import { describe, expect, it } from 'vitest';
import { simulatedFailure } from './api';

describe('simulatedFailure (?falla)', () => {
  it('does nothing without the flag', () => {
    expect(simulatedFailure('', '/menu')).toBe(false);
    expect(simulatedFailure('?sucursal=roma', '/menu')).toBe(false);
  });

  it('fails every request with a bare ?falla', () => {
    expect(simulatedFailure('?falla', '/orders/104')).toBe(true);
  });

  it('fails only the named resource with ?falla=menu', () => {
    expect(simulatedFailure('?falla=menu', '/menu')).toBe(true);
    expect(simulatedFailure('?falla=menu', '/orders')).toBe(false);
  });
});
