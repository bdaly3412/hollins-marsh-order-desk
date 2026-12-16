import { describe, expect, it } from 'vitest';
import { BASINS, PAINT_COLOURS, STONE_TOPS, TAPS, WASTES, byId, listify } from '@/domain/catalogue';

describe('catalogue', () => {
  it('has unique ids across every list', () => {
    const ids = [...PAINT_COLOURS, ...STONE_TOPS, ...BASINS, ...TAPS, ...WASTES].map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has a matching waste for every basin and finish', () => {
    for (const basin of BASINS) {
      for (const finish of ['brass', 'chrome'] as const) {
        expect(WASTES.find((w) => w.slotted === basin.hasOverflow && w.finish === finish)).toBeDefined();
      }
    }
  });

  it('finds items by id and returns undefined for unknown ids', () => {
    expect(byId(BASINS, 'ellis-500')?.widthMm).toBe(500);
    expect(byId(BASINS, 'nope')).toBeUndefined();
    expect(byId(BASINS, null)).toBeUndefined();
  });

  it('joins lists the way a person would write them', () => {
    expect(listify(['a'])).toBe('a');
    expect(listify(['a', 'b'])).toBe('a or b');
    expect(listify(['a', 'b', 'c'])).toBe('a, b or c');
  });
});
