import { describe, expect, it } from 'vitest';
import { buildSpec } from '@/domain/merge';
import { claim, msg } from './helpers';

const messages = [
  msg('m1', '2026-11-01T10:00:00Z', 'We would like it 800mm wide in Marsh Green please.'),
  msg('m2', '2026-11-02T10:00:00Z', 'Sorry, we measured again: make it 1000mm.'),
  msg('m3', '2026-11-03T10:00:00Z', 'Maybe the Carrara top? Not sure yet.'),
];

describe('buildSpec', () => {
  it('marks a field missing when nobody mentioned it', () => {
    expect(buildSpec([], messages).taps.status).toBe('missing');
  });

  it('proposes a value that is backed by a real quote', () => {
    const spec = buildSpec([claim('paintColour', 'marsh-green', 'm1', 'in Marsh Green')], messages);
    expect(spec.paintColour).toMatchObject({ status: 'proposed', value: 'marsh-green' });
  });

  it('takes the latest value and flags that it changed', () => {
    const spec = buildSpec(
      [claim('widthMm', 1000, 'm2', 'make it 1000mm'), claim('widthMm', 800, 'm1', '800mm wide')],
      messages,
    );
    expect(spec.widthMm.status).toBe('changed');
    expect(spec.widthMm.value).toBe(1000);
    expect(spec.widthMm.history.map((c) => c.value)).toEqual([800, 1000]);
  });

  it('treats a hedged statement as unclear', () => {
    const spec = buildSpec([claim('stoneTop', 'carrara-marble', 'm3', 'Maybe the Carrara top?', 'low')], messages);
    expect(spec.stoneTop.status).toBe('unclear');
  });

  it('throws out a claim whose quote is not in the message', () => {
    const spec = buildSpec([claim('stoneTop', 'nero-marquina', 'm1', 'black marble top')], messages);
    expect(spec.stoneTop.status).toBe('unclear');
    expect(spec.stoneTop.value).toBeNull();
    expect(spec.stoneTop.rejected[0].reason).toMatch(/quoted words/);
  });

  it('throws out a claim that points at a message that does not exist', () => {
    const spec = buildSpec([claim('paintColour', 'marsh-green', 'm9', 'in Marsh Green')], messages);
    expect(spec.paintColour.rejected[0].reason).toMatch(/isn't in this thread/);
  });

  it('throws out values that are not in the catalogue', () => {
    const spec = buildSpec([claim('paintColour', 'hague-blue', 'm1', 'in Marsh Green')], messages);
    expect(spec.paintColour.rejected[0].reason).toMatch(/isn't something we make/);
  });

  it('copes with sizes sent as text', () => {
    const spec = buildSpec([claim('widthMm', '800', 'm1', '800mm wide')], messages);
    expect(spec.widthMm.value).toBe(800);
  });

  it('ignores differences in case and spacing when checking quotes', () => {
    const spec = buildSpec([claim('paintColour', 'marsh-green', 'm1', 'IN  marsh green')], messages);
    expect(spec.paintColour.status).toBe('proposed');
  });

  it('marks a field confirmed when a person confirmed the current value', () => {
    const spec = buildSpec([claim('paintColour', 'marsh-green', 'm1', 'in Marsh Green')], messages, {
      paintColour: 'marsh-green',
    });
    expect(spec.paintColour.status).toBe('confirmed');
  });

  it('drops a confirmation if the customer changes their mind afterwards', () => {
    const spec = buildSpec(
      [claim('widthMm', 800, 'm1', '800mm wide'), claim('widthMm', 1000, 'm2', 'make it 1000mm')],
      messages,
      { widthMm: 800 },
    );
    expect(spec.widthMm.status).toBe('changed');
  });
});
