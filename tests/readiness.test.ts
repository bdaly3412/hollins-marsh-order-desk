import { describe, expect, it } from 'vitest';
import { assessReadiness } from '@/domain/readiness';
import { checkRules } from '@/domain/rules';
import { GOOD, confirmAll, specWith } from './helpers';

describe('assessReadiness', () => {
  it('is ready when every field is confirmed and nothing blocks', () => {
    const spec = confirmAll(specWith(GOOD));
    const r = assessReadiness(spec, checkRules(spec));
    expect(r).toMatchObject({ ready: true, stage: 'Ready to quote' });
  });

  it('waits on the customer when something is missing', () => {
    const spec = specWith({ widthMm: 800 });
    const r = assessReadiness(spec, checkRules(spec));
    expect(r.stage).toBe('Waiting on customer');
    expect(r.askCustomer).toHaveLength(6);
  });

  it('needs a team check when everything is there but unconfirmed', () => {
    const spec = specWith(GOOD);
    const r = assessReadiness(spec, checkRules(spec));
    expect(r.stage).toBe('Needs a team check');
    expect(r.toConfirm).toHaveLength(7);
  });

  it('is never ready while a blocking problem exists, even if everything is confirmed', () => {
    const spec = confirmAll(specWith({ ...GOOD, widthMm: 550 }));
    const r = assessReadiness(spec, checkRules(spec));
    expect(r.ready).toBe(false);
    expect(r.stage).toBe('Waiting on customer');
  });
});
