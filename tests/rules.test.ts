import { describe, expect, it } from 'vitest';
import { checkRules, type Issue } from '@/domain/rules';
import { GOOD, specWith } from './helpers';

const ids = (issues: Issue[]) => issues.map((i) => `${i.ruleId}:${i.severity}`);

describe('checkRules', () => {
  it('finds nothing wrong with a sensible spec', () => {
    expect(checkRules(specWith(GOOD))).toEqual([]);
  });

  it('says nothing about fields that are still missing', () => {
    expect(checkRules(specWith({}))).toEqual([]);
  });

  it('blocks a basin that is too wide for the unit and suggests one that fits', () => {
    const issues = checkRules(specWith({ ...GOOD, widthMm: 550 }));
    expect(ids(issues)).toContain('basin-fits:blocking');
    expect(issues.find((i) => i.ruleId === 'basin-fits')!.question).toContain('Ellis undermount basin, 400mm');
  });

  it('allows a basin with exactly 50mm either side', () => {
    expect(checkRules(specWith({ ...GOOD, widthMm: 600 }))).toEqual([]);
  });

  it('blocks a top longer than one slab', () => {
    const issues = checkRules(specWith({ ...GOOD, stoneTop: 'honed-limestone', widthMm: 1400 }));
    expect(ids(issues)).toEqual(['top-length:blocking']);
  });

  it('blocks a slotted waste on a basin without an overflow', () => {
    const issues = checkRules(specWith({ ...GOOD, basin: 'orla-450' }));
    expect(ids(issues)).toEqual(['waste-overflow:blocking']);
    expect(issues[0].question).toContain('Click-clack waste, unslotted, brass');
  });

  it('blocks widths we do not make', () => {
    expect(ids(checkRules(specWith({ ...GOOD, widthMm: 2000 })))).toContain('width-range:blocking');
  });

  it('blocks three-hole taps on a narrow unit', () => {
    const issues = checkRules(specWith({ ...GOOD, widthMm: 700, taps: 'hale-3h-chrome', waste: 'click-slotted-chrome' }));
    expect(ids(issues)).toEqual(['three-hole-width:blocking']);
  });

  it('warns about wall-mounted taps', () => {
    expect(ids(checkRules(specWith({ ...GOOD, taps: 'hale-wall-brass' })))).toEqual(['wall-taps:warning']);
  });

  it('warns when the tap and waste finishes differ', () => {
    expect(ids(checkRules(specWith({ ...GOOD, waste: 'click-slotted-chrome' })))).toEqual(['finish-match:warning']);
  });
});
