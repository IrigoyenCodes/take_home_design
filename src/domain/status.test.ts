import { describe, expect, it } from 'vitest';
import {
  ADVANCE_LABEL,
  CUSTOMER_MESSAGE,
  FLOW,
  isInQueue,
  next,
  prev,
  revertLabel,
  STATUS_LABEL,
} from './status';

describe('status flow', () => {
  it('moves forward one step at a time and stops at entregado', () => {
    expect(next('recibido')).toBe('preparando');
    expect(next('preparando')).toBe('listo');
    expect(next('listo')).toBe('entregado');
    expect(next('entregado')).toBeNull();
  });

  it('moves back one step and stops at recibido', () => {
    expect(prev('listo')).toBe('preparando');
    expect(prev('recibido')).toBeNull();
  });

  it('labels every state', () => {
    for (const status of FLOW) {
      expect(STATUS_LABEL[status]).toBeTruthy();
      expect(CUSTOMER_MESSAGE[status]).toBeTruthy();
    }
  });

  it('names the barra actions', () => {
    expect(ADVANCE_LABEL.recibido).toBe('Empezar');
    expect(ADVANCE_LABEL.entregado).toBeNull();
    expect(revertLabel('preparando')).toBe('Regresar a Recibido');
    expect(revertLabel('recibido')).toBeNull();
  });

  it('takes delivered orders out of the queue', () => {
    expect(isInQueue('listo')).toBe(true);
    expect(isInQueue('entregado')).toBe(false);
  });
});
