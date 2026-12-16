import { BASINS, STONE_TOPS, TAPS, WASTES, byId, listify } from './catalogue';
import type { FieldKey, Spec } from './spec';

// Fitting rules are plain code on purpose: they must be right every time and easy to explain.

export type Severity = 'blocking' | 'warning';

export interface Issue {
  ruleId: string;
  severity: Severity;
  title: string; // short, for lists and the sheet
  fields: FieldKey[];
  message: string; // for the team and the job card
  question: string; // for the chase message to the customer
}

export const MIN_WIDTH_MM = 400;
export const MAX_WIDTH_MM = 1800;
export const BASIN_CLEARANCE_MM = 100; // 50mm of stone either side of the basin
export const THREE_HOLE_MIN_WIDTH_MM = 800;

export function checkRules(spec: Spec): Issue[] {
  const width = typeof spec.widthMm.value === 'number' ? spec.widthMm.value : null;
  const top = byId(STONE_TOPS, spec.stoneTop.value);
  const basin = byId(BASINS, spec.basin.value);
  const taps = byId(TAPS, spec.taps.value);
  const waste = byId(WASTES, spec.waste.value);
  const issues: Issue[] = [];

  if (width !== null && (width < MIN_WIDTH_MM || width > MAX_WIDTH_MM)) {
    issues.push({
      ruleId: 'width-range',
      severity: 'blocking',
      title: 'Width out of range',
      fields: ['widthMm'],
      message: `${width}mm is outside the ${MIN_WIDTH_MM}-${MAX_WIDTH_MM}mm we make.`,
      question: `We make units between ${MIN_WIDTH_MM}mm and ${MAX_WIDTH_MM}mm wide, and I've got ${width}mm. Could you double-check the measurement?`,
    });
  }

  if (width !== null && basin && basin.widthMm + BASIN_CLEARANCE_MM > width) {
    const need = basin.widthMm + BASIN_CLEARANCE_MM;
    const fits = BASINS.filter((b) => b.mount === basin.mount && b.widthMm + BASIN_CLEARANCE_MM <= width);
    const suggestion = fits.length ? ` The ${listify(fits.map((b) => b.name))} would fit.` : '';
    issues.push({
      ruleId: 'basin-fits',
      severity: 'blocking',
      title: "Basin doesn't fit",
      fields: ['basin', 'widthMm'],
      message: `${basin.name} needs a unit at least ${need}mm wide. This one is ${width}mm.`,
      question: `The ${basin.name} needs a unit at least ${need}mm wide, and yours is ${width}mm.${suggestion} Would you like a smaller basin, or can the unit go wider?`,
    });
  }

  if (width !== null && top && width > top.maxLengthMm) {
    const oneSlab = STONE_TOPS.filter((t) => t.id !== top.id && t.maxLengthMm >= width).map((t) => t.name);
    issues.push({
      ruleId: 'top-length',
      severity: 'blocking',
      title: 'Top longer than one slab',
      fields: ['stoneTop', 'widthMm'],
      message: `${top.name} comes in slabs up to ${top.maxLengthMm}mm. A ${width}mm top would need a join.`,
      question: `${top.name} comes in slabs up to ${top.maxLengthMm}mm, so a ${width}mm top would need a join. Are you happy with a join, or would you like to look at ${listify(oneSlab)}, which we can do in one piece?`,
    });
  }

  if (basin && waste && basin.hasOverflow !== waste.slotted) {
    const right = WASTES.find((w) => w.slotted === basin.hasOverflow && w.finish === waste.finish)!;
    issues.push({
      ruleId: 'waste-overflow',
      severity: 'blocking',
      title: 'Wrong waste for basin',
      fields: ['waste', 'basin'],
      message: `${basin.name} ${basin.hasOverflow ? 'has' : 'has no'} overflow, so it needs a ${basin.hasOverflow ? 'slotted' : 'unslotted'} waste.`,
      question: `The ${basin.name} ${basin.hasOverflow ? 'has' : "doesn't have"} an overflow, so it needs ${basin.hasOverflow ? 'a slotted' : 'an unslotted'} waste. Shall I change it to the ${right.name}?`,
    });
  }

  if (width !== null && taps && taps.holes === 3 && width < THREE_HOLE_MIN_WIDTH_MM) {
    issues.push({
      ruleId: 'three-hole-width',
      severity: 'blocking',
      title: 'No room for three-hole taps',
      fields: ['taps', 'widthMm'],
      message: `Three-hole taps need at least ${THREE_HOLE_MIN_WIDTH_MM}mm. This unit is ${width}mm.`,
      question: `Three-hole taps need a unit at least ${THREE_HOLE_MIN_WIDTH_MM}mm wide, and yours is ${width}mm. Would a single-hole mixer work instead?`,
    });
  }

  if (taps && taps.mount === 'wall') {
    issues.push({
      ruleId: 'wall-taps',
      severity: 'warning',
      title: 'Wall-mounted taps',
      fields: ['taps'],
      message: 'Wall-mounted taps: cut no tap hole in the stone. Pipework must be in the wall before fitting.',
      question: "Your taps are wall-mounted, so we'll make the stone top without a tap hole. Can you confirm the pipes are going in the wall?",
    });
  }

  if (taps && waste && taps.finish !== waste.finish) {
    issues.push({
      ruleId: 'finish-match',
      severity: 'warning',
      title: "Tap and waste finishes don't match",
      fields: ['taps', 'waste'],
      message: `Taps are ${taps.finish}, waste is ${waste.finish}.`,
      question: `Your taps are ${taps.finish} and the waste is ${waste.finish}. Is that on purpose, or would you like them to match?`,
    });
  }

  return issues;
}
