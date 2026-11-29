// Test-only fixtures: a slice of mock/db.seed.json. Not imported by the app.
import { indexExtras, indexMenu } from './types';
import type { CartLine, Extra, MenuItem, Order } from './types';

const ALL = ['roma', 'coyoacan', 'polanco'] as MenuItem['locations'];
const WITH_KITCHEN = ['roma', 'coyoacan'] as MenuItem['locations'];

function item(
  partial: Pick<MenuItem, 'id' | 'name' | 'price' | 'category'> & {
    nutrition: [kcal: number, protein: number, sugar: number];
  } & Partial<Omit<MenuItem, 'nutrition'>>,
): MenuItem {
  const [kcal, protein, sugar] = partial.nutrition;
  return {
    caffeine: false,
    acceptsScoop: false,
    locations: ALL,
    soldOutAt: [],
    ...partial,
    nutrition: { kcal, protein, sugar, carbs: 0, fat: 0 },
  };
}

export const flatWhite = item({
  id: 1,
  name: 'Flat white',
  price: 62,
  category: 'café',
  caffeine: true,
  acceptsScoop: true,
  nutrition: [110, 6, 8],
});
export const cafeDeOlla = item({
  id: 10,
  name: 'Café de olla',
  price: 45,
  category: 'café',
  caffeine: true,
  locations: ['coyoacan'],
  nutrition: [90, 0, 20],
});
export const coldBrewProteico = item({
  id: 11,
  name: 'Cold brew proteico de vainilla',
  price: 85,
  category: 'café',
  caffeine: true,
  nutrition: [170, 25, 4],
});
export const matchaProteico = item({
  id: 12,
  name: 'Matcha latte proteico',
  price: 88,
  category: 'té',
  caffeine: true,
  nutrition: [210, 24, 7],
});
export const licuado = item({
  id: 13,
  name: 'Licuado de plátano y crema de cacahuate',
  price: 89,
  category: 'licuados',
  nutrition: [410, 32, 22],
});
export const shake = item({
  id: 14,
  name: 'Shake de cacao y avena',
  price: 85,
  category: 'licuados',
  nutrition: [330, 30, 9],
});
export const bowlClaras = item({
  id: 16,
  name: 'Bowl de claras, frijol y aguacate',
  price: 92,
  category: 'bowls',
  locations: WITH_KITCHEN,
  nutrition: [360, 28, 3],
});
export const oats = item({
  id: 17,
  name: 'Overnight oats de proteína',
  price: 75,
  category: 'bowls',
  locations: WITH_KITCHEN,
  nutrition: [320, 24, 9],
});
export const yogurt = item({
  id: 18,
  name: 'Yogurt griego con granola y frutos rojos',
  price: 82,
  category: 'bowls',
  locations: WITH_KITCHEN,
  nutrition: [340, 22, 16],
});
export const acai = item({
  id: 19,
  name: 'Açaí bowl con proteína',
  price: 95,
  category: 'bowls',
  locations: WITH_KITCHEN,
  soldOutAt: ['roma'],
  nutrition: [380, 20, 24],
});

export const menu: MenuItem[] = [
  flatWhite,
  cafeDeOlla,
  coldBrewProteico,
  matchaProteico,
  licuado,
  shake,
  bowlClaras,
  oats,
  yogurt,
  acai,
];
export const menuById = indexMenu(menu);

export const scoop: Extra = {
  id: 'scoop',
  name: 'Scoop de proteína',
  price: 20,
  nutrition: { kcal: 90, protein: 20, sugar: 1, carbs: 2, fat: 1 },
};
export const extrasById = indexExtras([scoop]);

export function line(
  menuId: number,
  qty = 1,
  extras: CartLine['extras'] = [],
  notes = '',
): CartLine {
  return { menuId, qty, extras, notes };
}

export function order(partial: Partial<Order> & Pick<Order, 'id'>): Order {
  return {
    locationId: 'roma',
    customer: 'Mariana',
    items: [],
    status: 'recibido',
    createdAt: '2026-11-24T09:00:00Z',
    ...partial,
  };
}
