import { describe, expect, it } from 'vitest';
import { isAllergyNote } from './notes';

describe('isAllergyNote', () => {
  it('flags allergies and intolerances, with or without accents', () => {
    expect(isAllergyNote('SIN lactosa, alérgica')).toBe(true);
    expect(isAllergyNote('alergico a la nuez')).toBe(true);
    expect(isAllergyNote('soy celíaca')).toBe(true);
  });

  it('leaves taste preferences alone', () => {
    expect(isAllergyNote('extra caliente')).toBe(false);
    expect(isAllergyNote('poco hielo, sin vainilla, pero con espuma (¿se puede?)')).toBe(false);
    expect(isAllergyNote('')).toBe(false);
  });
});
