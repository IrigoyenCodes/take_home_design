import type { ArtKind, Category, LocationId, MenuItem } from './types';
import { isSoldAt, isSoldOutAt } from './locations';

/** Menu sections in the order the customer sees them. "panadería" is shown as "Antojos". */
export const CATEGORY_ORDER = [
  'café',
  'té',
  'licuados',
  'bowls',
  'panadería',
] as const satisfies readonly Category[];

export const CATEGORY_LABEL: Record<Category, string> = {
  café: 'Café',
  té: 'Té y matcha',
  licuados: 'Licuados',
  bowls: 'Bowls',
  panadería: 'Antojos',
};

/** Only food runs out during the day; drinks are made to order and never get a switch. */
export const PERISHABLE: readonly Category[] = ['bowls', 'panadería'];

export const canRunOut = (item: Pick<MenuItem, 'category'>): boolean =>
  PERISHABLE.includes(item.category);

export interface AvailabilitySection {
  category: Category;
  label: string;
  items: MenuItem[];
}

/**
 * Barra "Disponibilidad": the perishable items this branch sells, grouped by category, in menu
 * order. Never sorted by sold-out state: a row that moves under the finger gets the wrong tap.
 */
export function availabilitySections(
  menu: readonly MenuItem[],
  locationId: LocationId,
): AvailabilitySection[] {
  return PERISHABLE.map((category) => ({
    category,
    label: CATEGORY_LABEL[category],
    items: menu.filter((item) => item.category === category && isSoldAt(item, locationId)),
  })).filter((section) => section.items.length > 0);
}

export function soldOutCount(menu: readonly MenuItem[], locationId: LocationId): number {
  return menu.filter((item) => isSoldAt(item, locationId) && isSoldOutAt(item, locationId)).length;
}

/** Default drawing per category, for items that come without `art`. */
const CATEGORY_ART: Record<Category, ArtKind> = {
  café: 'cup',
  té: 'matcha',
  licuados: 'smoothie',
  bowls: 'bowl',
  panadería: 'croissant',
};

export const artFor = (item: Pick<MenuItem, 'art' | 'category'>): ArtKind =>
  item.art ?? CATEGORY_ART[item.category];
