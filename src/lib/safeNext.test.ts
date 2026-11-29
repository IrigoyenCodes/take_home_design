import { describe, expect, it } from 'vitest';
import { safeNext } from './safeNext';

describe('safeNext', () => {
  it('keeps app paths and rejects anything that leaves the app', () => {
    expect(safeNext('/menu', '/')).toBe('/menu');
    expect(safeNext('//other.example', '/')).toBe('/');
    expect(safeNext('https://other.example', '/')).toBe('/');
    expect(safeNext(null, '/menu')).toBe('/menu');
  });
});
