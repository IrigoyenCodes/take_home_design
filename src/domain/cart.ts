import { canOrderAt, isSoldAt, isSoldOutAt } from './locations';
import { linePrice, lineNutrition, sumNutrition, ZERO_NUTRITION } from './nutrition';
import type {
  CartLine,
  ExtrasById,
  LocationId,
  MenuById,
  MenuItem,
  Nutrition,
  OrderItem,
} from './types';

// Cart lines and their reconciliation against the live menu of a branch.

/** Same item + same extras + same note = same line ("+" twice → qty 2). */
export function lineKey(line: Pick<CartLine, 'menuId' | 'extras' | 'notes'>): string {
  return `${line.menuId}|${[...line.extras].sort().join('+')}|${line.notes.trim()}`;
}

export function addLine(lines: readonly CartLine[], line: CartLine): CartLine[] {
  const key = lineKey(line);
  const existing = lines.find((l) => lineKey(l) === key);
  if (!existing) return [...lines, line];
  return lines.map((l) => (l === existing ? { ...l, qty: l.qty + line.qty } : l));
}

export function setLineQty(lines: readonly CartLine[], key: string, qty: number): CartLine[] {
  if (qty <= 0) return removeLine(lines, key);
  return lines.map((l) => (lineKey(l) === key ? { ...l, qty } : l));
}

export function removeLine(lines: readonly CartLine[], key: string): CartLine[] {
  return lines.filter((l) => lineKey(l) !== key);
}

/** Favorite editor: scoop on or off for one line (merges with an identical line if any). */
export function setLineExtras(
  lines: readonly CartLine[],
  key: string,
  extras: CartLine['extras'],
): CartLine[] {
  return lines.reduce<CartLine[]>(
    (acc, l) => addLine(acc, lineKey(l) === key ? { ...l, extras: [...extras] } : l),
    [],
  );
}

/** "Cambiar por…": swaps the item and drops extras the new item can't take. */
export function replaceLineItem(
  lines: readonly CartLine[],
  key: string,
  newItem: MenuItem,
): CartLine[] {
  return lines.reduce<CartLine[]>((acc, l) => {
    if (lineKey(l) !== key) return addLine(acc, l);
    return addLine(acc, {
      ...l,
      menuId: newItem.id,
      extras: newItem.acceptsScoop ? l.extras : [],
    });
  }, []);
}

export type LineIssue = 'missing' | 'not-here' | 'sold-out';

export const ISSUE_LABEL: Record<LineIssue, string> = {
  missing: 'Ya no está en el menú',
  'not-here': 'No hay en esta sucursal',
  'sold-out': 'Se acabó por hoy',
};

export interface ResolvedLine {
  key: string;
  line: CartLine;
  item: MenuItem | undefined;
  issue: LineIssue | null;
  price: number;
  nutrition: Nutrition;
}

export interface CartSummary {
  lines: ResolvedLine[];
  /** Units, counting quantities. */
  count: number;
  /** Price and nutrition of the lines that can be ordered. */
  total: number;
  nutrition: Nutrition;
  issues: ResolvedLine[];
  canSubmit: boolean;
}

function issueOf(item: MenuItem | undefined, locationId: LocationId): LineIssue | null {
  if (!item) return 'missing';
  if (!isSoldAt(item, locationId)) return 'not-here';
  if (isSoldOutAt(item, locationId)) return 'sold-out';
  return null;
}

export function resolveCart(
  lines: readonly CartLine[],
  menuById: MenuById,
  extrasById: ExtrasById,
  locationId: LocationId,
): CartSummary {
  const resolved = lines.map<ResolvedLine>((line) => {
    const item = menuById.get(line.menuId);
    return {
      key: lineKey(line),
      line,
      item,
      issue: issueOf(item, locationId),
      price: item ? linePrice(item, line, extrasById) : 0,
      nutrition: item ? lineNutrition(item, line, extrasById) : ZERO_NUTRITION,
    };
  });
  const ok = resolved.filter((l) => l.issue === null);
  const issues = resolved.filter((l) => l.issue !== null);

  return {
    lines: resolved,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: ok.reduce((sum, l) => sum + l.price, 0),
    nutrition: sumNutrition(ok.map((l) => l.nutrition)),
    issues,
    canSubmit: resolved.length > 0 && issues.length === 0,
  };
}

/**
 * "Cambiar por…" suggestion: same category, orderable at the branch, closest price.
 * Ties go to the one with more protein.
 */
export function replacementFor(
  item: MenuItem,
  menu: readonly MenuItem[],
  locationId: LocationId,
): MenuItem | undefined {
  return menu
    .filter((m) => m.id !== item.id && m.category === item.category && canOrderAt(m, locationId))
    .sort(
      (a, b) =>
        Math.abs(a.price - item.price) - Math.abs(b.price - item.price) ||
        b.nutrition.protein - a.nutrition.protein,
    )[0];
}

/** Items that were orderable at the branch and just ran out (to announce "Se acabó la …"). */
export function newlySoldOut(
  before: readonly MenuItem[],
  after: readonly MenuItem[],
  locationId: LocationId,
): MenuItem[] {
  const wasOrderable = new Set(before.filter((m) => canOrderAt(m, locationId)).map((m) => m.id));
  return after.filter((m) => wasOrderable.has(m.id) && isSoldOutAt(m, locationId));
}

export function toOrderItems(lines: readonly CartLine[]): OrderItem[] {
  return lines.map((l) => ({
    menuId: l.menuId,
    qty: l.qty,
    notes: l.notes.trim(),
    extras: [...l.extras],
  }));
}
