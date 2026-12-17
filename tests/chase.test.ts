import { describe, expect, it } from 'vitest';
import { draftChase } from '@/domain/chase';
import { buildSpec } from '@/domain/merge';
import { checkRules } from '@/domain/rules';
import { GOOD, claim, msg, specWith, threadWith } from './helpers';

describe('draftChase', () => {
  it('returns nothing when there is nothing to ask', () => {
    const spec = specWith(GOOD);
    expect(draftChase(threadWith([]), spec, checkRules(spec))).toBeNull();
  });

  it('asks one numbered question per missing field', () => {
    const spec = specWith({ widthMm: 800 });
    const text = draftChase(threadWith([]), spec, [])!;
    expect(text.match(/^\d+\. /gm)).toHaveLength(6);
    expect(text.startsWith('Hi Jo,')).toBe(true);
  });

  it('says "one thing", with no numbering, when there is only one question', () => {
    const spec = specWith({ ...GOOD, widthMm: 550 });
    const text = draftChase(threadWith([]), spec, checkRules(spec))!;
    expect(text).toContain('check one thing:');
    expect(text).toContain("Once I've got this");
    expect(text).not.toMatch(/^\d+\. /m);
  });

  it("writes to the partner's contact when the order came through a partner", () => {
    const spec = specWith({});
    const thread = threadWith([], { name: 'Studio Fenwick', contact: 'Anna Fenwick' });
    expect(draftChase(thread, spec, [])!.startsWith('Hi Anna,')).toBe(true);
  });

  it("quotes the customer's own words back when something is unclear", () => {
    const messages = [msg('m1', '2026-11-01T10:00:00Z', 'Maybe the Carrara top? Not sure yet.')];
    const spec = buildSpec([claim('stoneTop', 'carrara-marble', 'm1', 'Maybe the Carrara top?', 'low')], messages);
    expect(draftChase(threadWith(messages), spec, [])).toContain('You mentioned "Maybe the Carrara top?"');
  });

  it('never quotes our own call notes back to the customer', () => {
    const messages = [msg('m1', '2026-11-01T10:00:00Z', 'Call notes: thinks green, maybe pink.', 'team')];
    const spec = buildSpec([claim('paintColour', 'marsh-green', 'm1', 'thinks green, maybe pink', 'low')], messages);
    expect(draftChase(threadWith(messages), spec, [])).not.toContain('You mentioned');
  });

  it('includes questions from the fitting rules', () => {
    const spec = specWith({ ...GOOD, widthMm: 550 });
    expect(draftChase(threadWith([]), spec, checkRules(spec))).toContain('can the unit go wider?');
  });
});
