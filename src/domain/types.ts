// Domain types. Values are used exactly as they come from db.json ('recibido', 'café', …).

export type Category = 'café' | 'té' | 'licuados' | 'bowls' | 'panadería';
export type LocationId = 'roma' | 'coyoacan' | 'polanco';
export type ExtraId = 'scoop';
export type OrderStatus = 'recibido' | 'preparando' | 'listo' | 'entregado';

/** Which illustration draws the product (src/ui/ProductArt.tsx). */
export type ArtKind =
  | 'cup'
  | 'espresso'
  | 'mug'
  | 'jarrito'
  | 'iced'
  | 'matcha'
  | 'shaker'
  | 'smoothie'
  | 'bowl'
  | 'jar'
  | 'yogurt'
  | 'acai'
  | 'croissant'
  | 'concha';

/** Per serving, in grams (kcal for energy). Example values, not real nutrition facts. */
export interface Nutrition {
  kcal: number;
  protein: number;
  sugar: number;
  carbs: number;
  fat: number;
}

export interface Location {
  id: LocationId;
  name: string;
  address: string;
  closes: string;
  lat: number;
  lng: number;
}

export interface Extra {
  id: ExtraId;
  name: string;
  price: number;
  nutrition: Nutrition;
}

export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: Category;
  caffeine: boolean;
  acceptsScoop: boolean;
  nutrition: Nutrition;
  /** Branches that sell it. */
  locations: LocationId[];
  /** Branches where it ran out today. Replaces the brief's global `soldOut` flag. */
  soldOutAt: LocationId[];
  /** Illustration. Optional: without it, the category's default drawing is used. */
  art?: ArtKind;
}

export interface OrderItem {
  menuId: number;
  qty: number;
  notes: string;
  /** Optional so the brief's original orders (without extras) stay valid. */
  extras?: ExtraId[];
}

export interface Order {
  id: number;
  locationId: LocationId;
  customer: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
  statusChangedAt?: string;
}

/** A line in the cart or in a favorite: an order item with extras always present. */
export type CartLine = OrderItem & { extras: ExtraId[] };

export type MenuById = ReadonlyMap<number, MenuItem>;
export type ExtrasById = ReadonlyMap<ExtraId, Extra>;

export function indexMenu(menu: readonly MenuItem[]): MenuById {
  return new Map(menu.map((item) => [item.id, item]));
}

export function indexExtras(extras: readonly Extra[]): ExtrasById {
  return new Map(extras.map((extra) => [extra.id, extra]));
}
