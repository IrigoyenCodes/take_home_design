import { canOrderAt } from './locations';
import { unitNutrition, unitPrice } from './nutrition';
import type { ExtraId, ExtrasById, LocationId, MenuItem, Nutrition } from './types';

// Post-gym quiz: training of the day, protein target, Granito's mood and "Para ti".

export type Training = 'pierna' | 'torso' | 'brazos' | 'cardio' | 'pre' | 'descanso';

export const TRAINING_LABEL: Record<Training, string> = {
  pierna: 'Pierna',
  torso: 'Pecho y espalda',
  brazos: 'Brazos',
  cardio: 'Cardio',
  pre: 'Voy a entrenar',
  descanso: 'Descanso',
};

/** What counts as each one ("sentadilla, peso muerto"), under the label in the quiz. */
export const TRAINING_HINT: Record<Training, string> = {
  pierna: 'sentadilla, peso muerto',
  torso: 'press, remo',
  brazos: 'bíceps, tríceps',
  cardio: 'correr, bici',
  pre: 'pre-entreno',
  descanso: 'hoy no toca',
};

export const TRAININGS = [
  'pierna',
  'torso',
  'brazos',
  'cardio',
  'pre',
  'descanso',
] as const satisfies readonly Training[];

export interface Today {
  training: Training;
  /** Grams of protein the customer wants per order ("30 g o más"). */
  proteinMin: number;
}

export const PROTEIN_RANGE = { min: 10, max: 40, step: 5 } as const;

/** Granito gets more intense every 10 g. `from` is the lowest gram value of each level. */
export const GRANITO_LEVELS = [
  { level: 1, from: 0, label: 'Tranqui' },
  { level: 2, from: 15, label: 'Despierto' },
  { level: 3, from: 25, label: 'Con todo' },
  { level: 4, from: 35, label: 'Modo bestia' },
] as const;

export type GranitoLevel = (typeof GRANITO_LEVELS)[number];

export function granitoLevel(grams: number): GranitoLevel {
  return [...GRANITO_LEVELS].reverse().find((l) => grams >= l.from) ?? GRANITO_LEVELS[0];
}

export interface Suggestion {
  item: MenuItem;
  extras: ExtraId[];
  nutrition: Nutrition;
  price: number;
}

export interface Suggestions {
  picks: Suggestion[];
  /** Best option that falls just short of the target ("a 2 g de tu meta"). */
  near: (Suggestion & { missing: number }) | null;
}

const NEAR_WINDOW_G = 5;

function candidates(menu: readonly MenuItem[], extrasById: ExtrasById, locationId: LocationId) {
  const scoopAvailable = extrasById.has('scoop');
  return menu
    .filter((item) => canOrderAt(item, locationId))
    .flatMap((item) => {
      const variants: ExtraId[][] = [[]];
      if (item.acceptsScoop && scoopAvailable) variants.push(['scoop']);
      return variants.map<Suggestion>((extras) => ({
        item,
        extras,
        nutrition: unitNutrition(item, extras, extrasById),
        price: unitPrice(item, extras, extrasById),
      }));
    });
}

function compareFor(training: Training) {
  return (a: Suggestion, b: Suggestion) => {
    if (training === 'pre' && a.item.caffeine !== b.item.caffeine) return a.item.caffeine ? -1 : 1;
    if (training === 'descanso') {
      return a.nutrition.sugar - b.nutrition.sugar || b.nutrition.protein - a.nutrition.protein;
    }
    return b.nutrition.protein - a.nutrition.protein || a.nutrition.sugar - b.nutrition.sugar;
  };
}

/**
 * "Para ti": orderable items that reach the protein target. When both the plain item and the
 * scoop version qualify, keeps the plain one (cheaper, fewer extras).
 */
export function suggestionsFor(
  menu: readonly MenuItem[],
  extrasById: ExtrasById,
  locationId: LocationId,
  today: Today,
  limit = 3,
): Suggestions {
  const all = candidates(menu, extrasById, locationId);
  const qualifying = new Map<number, Suggestion>();
  for (const s of all) {
    if (s.nutrition.protein < today.proteinMin) continue;
    const current = qualifying.get(s.item.id);
    if (!current || s.extras.length < current.extras.length) qualifying.set(s.item.id, s);
  }
  const picks = [...qualifying.values()].sort(compareFor(today.training)).slice(0, limit);

  const pickedIds = new Set(picks.map((p) => p.item.id));
  const nearest = all
    .filter(
      (s) =>
        !pickedIds.has(s.item.id) &&
        !qualifying.has(s.item.id) &&
        s.nutrition.protein < today.proteinMin &&
        s.nutrition.protein >= today.proteinMin - NEAR_WINDOW_G,
    )
    .sort((a, b) => b.nutrition.protein - a.nutrition.protein)[0];

  return {
    picks,
    near: nearest ? { ...nearest, missing: today.proteinMin - nearest.nutrition.protein } : null,
  };
}
