import { describe, expect, it } from 'vitest';
import { granitoLevel, suggestionsFor } from './recommend';
import { extrasById, menu } from './test-fixtures';

describe('granitoLevel', () => {
  it('gets more intense every 10 g', () => {
    expect(granitoLevel(10).label).toBe('Tranqui');
    expect(granitoLevel(15).label).toBe('Despierto');
    expect(granitoLevel(25).label).toBe('Con todo');
    expect(granitoLevel(30).level).toBe(3);
    expect(granitoLevel(35).label).toBe('Modo bestia');
    expect(granitoLevel(40).level).toBe(4);
  });
});

describe('suggestionsFor', () => {
  it('picks the most protein first among what reaches the target', () => {
    const { picks } = suggestionsFor(menu, extrasById, 'roma', {
      training: 'pierna',
      proteinMin: 25,
    });
    expect(picks.map((p) => p.nutrition.protein)).toEqual([32, 30, 28]);
  });

  it('offers the scoop version when only it reaches the target', () => {
    const { picks } = suggestionsFor(
      menu,
      extrasById,
      'polanco',
      { training: 'pierna', proteinMin: 26 },
      10,
    );
    const flatWhite = picks.find((p) => p.item.id === 1);
    expect(flatWhite?.extras).toEqual(['scoop']);
    expect(flatWhite?.price).toBe(82);
  });

  it('prefers the plain item when it already reaches the target', () => {
    const { picks } = suggestionsFor(
      menu,
      extrasById,
      'roma',
      { training: 'pierna', proteinMin: 5 },
      20,
    );
    expect(picks.find((p) => p.item.id === 1)?.extras).toEqual([]);
  });

  it('never suggests something sold out at the branch', () => {
    const { picks, near } = suggestionsFor(
      menu,
      extrasById,
      'roma',
      { training: 'pierna', proteinMin: 10 },
      20,
    );
    expect(picks.some((p) => p.item.id === 19)).toBe(false);
    expect(near?.item.id).not.toBe(19);
  });

  it('says how far the closest option falls short', () => {
    const { near } = suggestionsFor(menu, extrasById, 'roma', {
      training: 'pierna',
      proteinMin: 33,
    });
    expect(near?.nutrition.protein).toBe(32);
    expect(near?.missing).toBe(1);
  });

  it('puts caffeine first before training', () => {
    const { picks } = suggestionsFor(menu, extrasById, 'roma', { training: 'pre', proteinMin: 24 });
    expect(picks[0]?.item.caffeine).toBe(true);
  });
});
