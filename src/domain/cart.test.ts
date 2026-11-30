import { describe, expect, it } from 'vitest';
import {
  addLine,
  lineKey,
  newlySoldOut,
  replaceLineItem,
  replacementFor,
  resolveCart,
  setLineExtras,
  setLineQty,
  toOrderItems,
} from './cart';
import {
  acai,
  bowlClaras,
  extrasById,
  flatWhite,
  line,
  menu,
  menuById,
  oats,
} from './test-fixtures';

describe('cart lines', () => {
  it('merges the same item with the same extras and note', () => {
    const lines = addLine(addLine([], line(1)), line(1));
    expect(lines).toHaveLength(1);
    expect(lines[0]?.qty).toBe(2);
  });

  it('keeps a scoop version as its own line', () => {
    expect(addLine([line(1)], line(1, 1, ['scoop']))).toHaveLength(2);
  });

  it('removes a line when its quantity reaches zero', () => {
    const lines = [line(1, 2)];
    expect(setLineQty(lines, lineKey(line(1)), 0)).toEqual([]);
    expect(setLineQty(lines, lineKey(line(1)), 3)[0]?.qty).toBe(3);
  });

  it('drops the scoop when swapping to an item that does not take it', () => {
    const lines = replaceLineItem([line(1, 1, ['scoop'])], lineKey(line(1, 1, ['scoop'])), oats);
    expect(lines).toEqual([line(17)]);
  });

  it('turns the scoop on for one line and merges it with an identical line', () => {
    const lines = [line(1, 1), line(1, 2, ['scoop'])];
    const merged = setLineExtras(lines, lineKey(line(1)), ['scoop']);
    expect(merged).toEqual([line(1, 3, ['scoop'])]);
  });

  it('trims notes for the POST', () => {
    expect(toOrderItems([line(1, 1, [], '  extra caliente ')])[0]?.notes).toBe('extra caliente');
  });
});

describe('resolveCart', () => {
  it('totals price and protein when everything can be ordered', () => {
    const summary = resolveCart([line(1, 1, ['scoop']), line(17)], menuById, extrasById, 'roma');
    expect(summary.canSubmit).toBe(true);
    expect(summary.total).toBe(157);
    expect(summary.nutrition.protein).toBe(50);
    expect(summary.count).toBe(2);
  });

  it('flags sold-out, not-at-this-branch and missing lines and blocks the order', () => {
    const roma = resolveCart([line(19), line(999), line(1)], menuById, extrasById, 'roma');
    expect(roma.lines.map((l) => l.issue)).toEqual(['sold-out', 'missing', null]);
    expect(roma.canSubmit).toBe(false);
    expect(roma.total).toBe(flatWhite.price);

    const polanco = resolveCart([line(16)], menuById, extrasById, 'polanco');
    expect(polanco.issues[0]?.issue).toBe('not-here');
  });

  it('cannot submit an empty cart', () => {
    expect(resolveCart([], menuById, extrasById, 'roma').canSubmit).toBe(false);
  });
});

describe('sold out while ordering', () => {
  it('suggests the closest price in the same category that can be ordered', () => {
    expect(replacementFor(acai, menu, 'roma')).toBe(bowlClaras);
  });

  it('detects only items that just ran out at this branch', () => {
    const after = menu.map((m) => (m.id === oats.id ? { ...m, soldOutAt: ['roma' as const] } : m));
    expect(newlySoldOut(menu, after, 'roma').map((m) => m.id)).toEqual([oats.id]);
    expect(newlySoldOut(menu, after, 'coyoacan')).toEqual([]);
  });
});
