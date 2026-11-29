import type { ExtraId, ExtrasById, MenuItem, Nutrition } from './types';

// All nutrition math lives here: lines, the scoop and order totals.

export const ZERO_NUTRITION: Nutrition = { kcal: 0, protein: 0, sugar: 0, carbs: 0, fat: 0 };

export function addNutrition(a: Nutrition, b: Nutrition): Nutrition {
  return {
    kcal: a.kcal + b.kcal,
    protein: a.protein + b.protein,
    sugar: a.sugar + b.sugar,
    carbs: a.carbs + b.carbs,
    fat: a.fat + b.fat,
  };
}

export function scaleNutrition(n: Nutrition, factor: number): Nutrition {
  return {
    kcal: n.kcal * factor,
    protein: n.protein * factor,
    sugar: n.sugar * factor,
    carbs: n.carbs * factor,
    fat: n.fat * factor,
  };
}

export function sumNutrition(list: readonly Nutrition[]): Nutrition {
  return list.reduce(addNutrition, ZERO_NUTRITION);
}

function knownExtras(extras: readonly ExtraId[] | undefined, extrasById: ExtrasById) {
  return (extras ?? []).flatMap((id) => {
    const extra = extrasById.get(id);
    return extra ? [extra] : [];
  });
}

/** One unit of the item with its extras (e.g. Flat white + scoop = 26 g). */
export function unitNutrition(
  item: MenuItem,
  extras: readonly ExtraId[] | undefined,
  extrasById: ExtrasById,
): Nutrition {
  return sumNutrition([item.nutrition, ...knownExtras(extras, extrasById).map((e) => e.nutrition)]);
}

export function unitPrice(
  item: MenuItem,
  extras: readonly ExtraId[] | undefined,
  extrasById: ExtrasById,
): number {
  return knownExtras(extras, extrasById).reduce((total, extra) => total + extra.price, item.price);
}

export function lineNutrition(
  item: MenuItem,
  line: { qty: number; extras?: readonly ExtraId[] },
  extrasById: ExtrasById,
): Nutrition {
  return scaleNutrition(unitNutrition(item, line.extras, extrasById), line.qty);
}

export function linePrice(
  item: MenuItem,
  line: { qty: number; extras?: readonly ExtraId[] },
  extrasById: ExtrasById,
): number {
  return unitPrice(item, line.extras, extrasById) * line.qty;
}
