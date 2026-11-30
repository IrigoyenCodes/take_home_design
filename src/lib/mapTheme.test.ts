import { describe, expect, it } from 'vitest';
import { themeLayers } from './mapTheme';
import type { MapPalette } from './mapTheme';

const palette: MapPalette = {
  land: 'land',
  park: 'park',
  water: 'water',
  road: 'road',
  casing: 'casing',
  building: 'building',
  rail: 'rail',
  label: 'label',
  halo: 'halo',
};

const value = (id: string, type: string, property: string) =>
  themeLayers([{ id, type }], palette).find((c) => c.property === property)?.value;

describe('themeLayers', () => {
  it('paints land, water and parks with the palette', () => {
    expect(value('background', 'background', 'background-color')).toBe('land');
    expect(value('water', 'fill', 'fill-color')).toBe('water');
    expect(value('waterway', 'line', 'line-color')).toBe('water');
    expect(value('park', 'fill', 'fill-color')).toBe('park');
  });

  it('keeps roads quiet: light fill, line-colored casing', () => {
    expect(value('highway_major_inner', 'line', 'line-color')).toBe('road');
    expect(value('highway_major_casing', 'line', 'line-color')).toBe('casing');
    expect(value('railway_transit', 'line', 'line-color')).toBe('rail');
  });

  it('mutes every label and gives it a halo', () => {
    expect(value('label_city', 'symbol', 'text-color')).toBe('label');
    expect(value('label_city', 'symbol', 'text-halo-color')).toBe('halo');
  });
});
