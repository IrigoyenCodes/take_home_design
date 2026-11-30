import { describe, expect, it } from 'vitest';
import {
  activeMenuOptions,
  branchNote,
  menuSections,
  proteinWithScoop,
  reachesProtein,
  rowNutrition,
  visibleMenu,
} from './menu';
import { cafeDeOlla, extrasById, flatWhite, licuado, menu, shake } from './test-fixtures';

const view = { locationId: 'roma' as const, sort: 'categoria' as const, onlyHighProtein: false };

describe('menu', () => {
  it('shows only what the branch sells, sold-out items included and in place', () => {
    const ids = visibleMenu(menu, extrasById, view).map((i) => i.id);
    expect(ids).not.toContain(cafeDeOlla.id);
    expect(ids).toContain(19); // açaí, sold out at roma
  });

  it('sorts by protein, by sugar and by price', () => {
    const top = (sort: 'proteina' | 'azucar' | 'precio') =>
      visibleMenu(menu, extrasById, { ...view, sort })[0]?.name;
    expect(top('proteina')).toBe(licuado.name);
    expect(top('azucar')).toBe('Bowl de claras, frijol y aguacate');
    expect(top('precio')).toBe(flatWhite.name);
  });

  it('"Solo 20 g o más" keeps items that get there with a scoop', () => {
    expect(proteinWithScoop(flatWhite, extrasById)).toBe(26);
    expect(proteinWithScoop(shake, extrasById)).toBeNull();
    expect(reachesProtein(flatWhite, 20, extrasById)).toBe(true);
    const ids = visibleMenu(menu, extrasById, { ...view, onlyHighProtein: true }).map((i) => i.id);
    expect(ids).toContain(flatWhite.id);
  });

  it('a row shows its own protein, or the scoop figures when that is why the filter kept it', () => {
    expect(rowNutrition(flatWhite, extrasById, false)).toMatchObject({
      protein: 6,
      sugar: flatWhite.nutrition.sugar,
      withScoop: false,
      high: false,
    });
    const scooped = rowNutrition(flatWhite, extrasById, true);
    expect(scooped).toMatchObject({ protein: 26, withScoop: true, high: true });
    expect(scooped.sugar).toBeGreaterThanOrEqual(flatWhite.nutrition.sugar);
    expect(rowNutrition(licuado, extrasById, true)).toMatchObject({
      protein: licuado.nutrition.protein,
      withScoop: false,
      high: true,
    });
    expect(rowNutrition(shake, extrasById, true).withScoop).toBe(false);
  });

  it('counts the view options that differ from the default', () => {
    expect(activeMenuOptions({ sort: 'categoria', onlyHighProtein: false })).toBe(0);
    expect(activeMenuOptions({ sort: 'proteina', onlyHighProtein: true })).toBe(2);
  });

  it('groups sections in menu order, only the ones with items', () => {
    const sections = menuSections(visibleMenu(menu, extrasById, view));
    expect(sections.map((s) => s.label)).toEqual(['Café', 'Té y matcha', 'Licuados', 'Bowls']);
    expect(sections[0]?.items).toHaveLength(2);
  });

  it('describes how each branch differs', () => {
    expect(branchNote(menu, 'roma')).toBe('menú completo');
    expect(branchNote(menu, 'coyoacan')).toBe('+ café de olla');
    expect(branchNote(menu, 'polanco')).toBe('solo bebidas');
  });
});
