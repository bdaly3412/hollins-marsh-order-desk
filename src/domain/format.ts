import { BASINS, PAINT_COLOURS, STONE_TOPS, TAPS, WASTES, byId, type CatalogueItem } from './catalogue';
import type { FieldKey, SpecValue } from './spec';

const LISTS: Partial<Record<FieldKey, readonly CatalogueItem[]>> = {
  paintColour: PAINT_COLOURS,
  stoneTop: STONE_TOPS,
  basin: BASINS,
  taps: TAPS,
  waste: WASTES,
};

export function formatValue(field: FieldKey, value: SpecValue | null): string {
  if (value === null) return 'Not given yet';
  const list = LISTS[field];
  if (!list) return `${value}mm`;
  return byId(list, value)?.name ?? String(value);
}
