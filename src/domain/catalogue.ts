// Invented for the demo. In real life this comes from Sam's price list.

export type Finish = 'brass' | 'chrome';

export interface CatalogueItem {
  id: string;
  name: string;
  aliases: string[];
}

export interface StoneTop extends CatalogueItem {
  maxLengthMm: number; // longest single slab we can cut
}

export interface Basin extends CatalogueItem {
  mount: 'undermount' | 'countertop';
  widthMm: number;
  hasOverflow: boolean;
}

export interface Tap extends CatalogueItem {
  mount: 'deck' | 'wall';
  holes: 0 | 1 | 3;
  finish: Finish;
}

export interface Waste extends CatalogueItem {
  slotted: boolean;
  finish: Finish;
}

export const PAINT_COLOURS: CatalogueItem[] = [
  { id: 'chalk-white', name: 'Chalk White', aliases: ['white', 'off white'] },
  { id: 'marsh-green', name: 'Marsh Green', aliases: ['green', 'sage'] },
  { id: 'ink-blue', name: 'Ink Blue', aliases: ['blue', 'navy', 'dark blue'] },
  { id: 'pebble-grey', name: 'Pebble Grey', aliases: ['grey', 'gray'] },
  { id: 'clay-pink', name: 'Clay Pink', aliases: ['pink', 'plaster pink'] },
];

export const STONE_TOPS: StoneTop[] = [
  { id: 'carrara-marble', name: 'Carrara marble', maxLengthMm: 2400, aliases: ['carrara', 'white marble'] },
  { id: 'nero-marquina', name: 'Nero Marquina marble', maxLengthMm: 1800, aliases: ['nero', 'black marble'] },
  { id: 'white-quartz', name: 'White quartz', maxLengthMm: 3000, aliases: ['quartz'] },
  { id: 'honed-limestone', name: 'Honed limestone', maxLengthMm: 1200, aliases: ['limestone'] },
];

export const BASINS: Basin[] = [
  { id: 'ellis-400', name: 'Ellis undermount basin, 400mm', mount: 'undermount', widthMm: 400, hasOverflow: true, aliases: ['ellis 400', 'small undermount'] },
  { id: 'ellis-500', name: 'Ellis undermount basin, 500mm', mount: 'undermount', widthMm: 500, hasOverflow: true, aliases: ['ellis 500', 'large undermount'] },
  { id: 'orla-450', name: 'Orla countertop basin, 450mm', mount: 'countertop', widthMm: 450, hasOverflow: false, aliases: ['orla 450', 'small countertop'] },
  { id: 'orla-600', name: 'Orla countertop basin, 600mm', mount: 'countertop', widthMm: 600, hasOverflow: false, aliases: ['orla 600', 'large countertop'] },
];

export const TAPS: Tap[] = [
  { id: 'hale-mono-brass', name: 'Hale mono mixer, brushed brass', mount: 'deck', holes: 1, finish: 'brass', aliases: ['brass mono mixer', 'brass mixer'] },
  { id: 'hale-3h-chrome', name: 'Hale three-hole mixer, chrome', mount: 'deck', holes: 3, finish: 'chrome', aliases: ['three-hole chrome', '3 hole mixer'] },
  { id: 'hale-wall-brass', name: 'Hale wall-mounted mixer, brushed brass', mount: 'wall', holes: 0, finish: 'brass', aliases: ['wall mixer', 'wall-mounted brass taps'] },
];

export const WASTES: Waste[] = [
  { id: 'click-slotted-brass', name: 'Click-clack waste, slotted, brass', slotted: true, finish: 'brass', aliases: ['slotted brass waste'] },
  { id: 'click-unslotted-brass', name: 'Click-clack waste, unslotted, brass', slotted: false, finish: 'brass', aliases: ['unslotted brass waste'] },
  { id: 'click-slotted-chrome', name: 'Click-clack waste, slotted, chrome', slotted: true, finish: 'chrome', aliases: ['slotted chrome waste'] },
  { id: 'click-unslotted-chrome', name: 'Click-clack waste, unslotted, chrome', slotted: false, finish: 'chrome', aliases: ['unslotted chrome waste'] },
];

export function byId<T extends CatalogueItem>(list: readonly T[], id: unknown): T | undefined {
  return list.find((item) => item.id === id);
}

/** ['a','b','c'] -> 'a, b or c' */
export function listify(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`;
}
