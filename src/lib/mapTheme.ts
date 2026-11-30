// Recolors the OpenFreeMap "positron" style with Grano's tokens: crema land, cobalto-suave
// water, quiet roads and muted labels, so the pins are the only strong thing on the map.

export interface MapPalette {
  land: string;
  park: string;
  water: string;
  road: string;
  casing: string;
  building: string;
  rail: string;
  label: string;
  halo: string;
}

export interface PaintChange {
  layer: string;
  property: string;
  value: string;
}

interface StyleLayer {
  id: string;
  type: string;
}

function colorFor(layer: StyleLayer, p: MapPalette): Array<[string, string]> {
  const { id, type } = layer;
  if (type === 'background') return [['background-color', p.land]];
  if (type === 'symbol') {
    return [
      ['text-color', p.label],
      ['text-halo-color', p.halo],
    ];
  }
  if (type === 'fill') {
    if (id.includes('water')) return [['fill-color', p.water]];
    if (id === 'building') return [['fill-color', p.building]];
    if (
      id.includes('park') ||
      id.includes('wood') ||
      id.includes('glacier') ||
      id.includes('ice')
    ) {
      return [['fill-color', p.park]];
    }
    if (id.includes('residential')) return [['fill-color', p.land]];
    return [['fill-color', p.road]];
  }
  if (type === 'line') {
    if (id.includes('water')) return [['line-color', p.water]];
    if (id.includes('casing')) return [['line-color', p.casing]];
    if (id.includes('rail') || id.includes('boundary')) return [['line-color', p.rail]];
    return [['line-color', p.road]];
  }
  return [];
}

export function themeLayers(layers: readonly StyleLayer[], palette: MapPalette): PaintChange[] {
  return layers.flatMap((layer) =>
    colorFor(layer, palette).map(([property, value]) => ({ layer: layer.id, property, value })),
  );
}

/** A spacing token in px, for APIs that take numbers (MapLibre padding). */
export function spacePx(name: string, root: Element = document.documentElement): number {
  return Number.parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
}

/** Reads the palette from tokens.css (hex values: MapLibre's color parser needs plain colors). */
export function paletteFromTokens(root: Element = document.documentElement): MapPalette {
  const css = getComputedStyle(root);
  const token = (name: string) => css.getPropertyValue(name).trim();
  return {
    land: token('--color-bg'),
    park: token('--color-surface-2'),
    water: token('--color-accent-soft'),
    road: token('--color-surface'),
    casing: token('--color-line'),
    building: token('--color-line'),
    rail: token('--color-line-strong'),
    label: token('--color-ink-muted'),
    halo: token('--color-bg'),
  };
}
