import { CATEGORY_LABEL, CATEGORY_ORDER } from './categories';
import { menuAt } from './locations';
import { unitNutrition } from './nutrition';
import type { Category, ExtrasById, LocationId, MenuItem } from './types';

// The customer's menu: how it is sorted, filtered and grouped. Availability never changes the
// order (a row that moves while you look at it gets the wrong tap).

export type MenuSort = 'categoria' | 'proteina' | 'azucar' | 'precio';

export const SORT_LABEL: Record<MenuSort, string> = {
  categoria: 'Categoría',
  proteina: 'Más proteína',
  azucar: 'Menos azúcar',
  precio: 'Precio',
};

export const MENU_SORTS = [
  'categoria',
  'proteina',
  'azucar',
  'precio',
] as const satisfies readonly MenuSort[];

/** "Solo 20 g o más". */
export const HIGH_PROTEIN_G = 20;

/** Protein with the scoop, when the item takes one (null otherwise). */
export function proteinWithScoop(item: MenuItem, extrasById: ExtrasById): number | null {
  if (!item.acceptsScoop || !extrasById.has('scoop')) return null;
  return unitNutrition(item, ['scoop'], extrasById).protein;
}

/** Reaches the grams by itself or with a scoop (the row then says "Con scoop: 26 g"). */
export function reachesProtein(item: MenuItem, grams: number, extrasById: ExtrasById): boolean {
  return item.nutrition.protein >= grams || (proteinWithScoop(item, extrasById) ?? 0) >= grams;
}

const byMenuOrder = (a: MenuItem, b: MenuItem) =>
  CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) || a.id - b.id;

const COMPARE: Record<MenuSort, (a: MenuItem, b: MenuItem) => number> = {
  categoria: byMenuOrder,
  proteina: (a, b) => b.nutrition.protein - a.nutrition.protein || a.price - b.price,
  azucar: (a, b) =>
    a.nutrition.sugar - b.nutrition.sugar || b.nutrition.protein - a.nutrition.protein,
  precio: (a, b) => a.price - b.price || byMenuOrder(a, b),
};

export interface MenuView {
  locationId: LocationId;
  sort: MenuSort;
  onlyHighProtein: boolean;
}

/** What the branch sells, filtered and sorted. Sold-out items stay where they are. */
export function visibleMenu(
  menu: readonly MenuItem[],
  extrasById: ExtrasById,
  { locationId, sort, onlyHighProtein }: MenuView,
): MenuItem[] {
  return menuAt(menu, locationId)
    .filter((item) => !onlyHighProtein || reachesProtein(item, HIGH_PROTEIN_G, extrasById))
    .sort(COMPARE[sort]);
}

export interface MenuSection {
  category: Category;
  label: string;
  items: MenuItem[];
  minPrice: number;
  maxPrice: number;
}

/** "Café · 5 · $45–$85": sections in menu order, only the ones with something in them. */
export function menuSections(items: readonly MenuItem[]): MenuSection[] {
  return CATEGORY_ORDER.flatMap((category) => {
    const inSection = items.filter((item) => item.category === category);
    if (inSection.length === 0) return [];
    const prices = inSection.map((item) => item.price);
    return [
      {
        category,
        label: CATEGORY_LABEL[category],
        items: inSection,
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
      },
    ];
  });
}

/**
 * One line about how a branch's menu differs: "solo bebidas", "+ café de olla" or
 * "menú completo". Shown under each branch in "¿Dónde recoges?".
 */
export function branchNote(menu: readonly MenuItem[], locationId: LocationId): string {
  const here = menuAt(menu, locationId);
  if (!here.some((item) => item.category === 'bowls' || item.category === 'panadería')) {
    return 'solo bebidas';
  }
  const exclusive = here.filter((item) => item.locations.length === 1);
  if (exclusive.length > 0) {
    return `+ ${exclusive.map((item) => item.name.toLocaleLowerCase('es-MX')).join(', ')}`;
  }
  return 'menú completo';
}
