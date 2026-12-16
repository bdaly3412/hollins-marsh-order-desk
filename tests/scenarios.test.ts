import { describe, expect, it } from 'vitest';
import { draftChase } from '@/domain/chase';
import { deriveOrder } from '@/domain/derive';
import { loadThread } from '@/lib/orders';
import { claim } from './helpers';

describe('scenarios on the demo data', () => {
  it("HM-1043: the designer's spec is flagged because the basin won't fit", () => {
    const thread = loadThread('HM-1043');
    const claims = [
      claim('widthMm', 550, 'm2', 'Unit 550mm wide'),
      claim('basin', 'ellis-500', 'm2', 'Ellis 500 undermount basin'),
    ];
    const { spec, issues } = deriveOrder({ thread, claims, extractedBy: null, extractedAt: null }, {});
    expect(issues.map((i) => i.ruleId)).toContain('basin-fits');
    expect(draftChase(thread, spec, issues)).toMatch(/^Hi Anna,/);
  });

  it('HM-1042: the width change is caught and the waste is asked for', () => {
    const thread = loadThread('HM-1042');
    const claims = [
      claim('widthMm', 800, 'm1', 'one 800 wide'),
      claim('widthMm', 1000, 'm4', "it's actually 1000mm not 800"),
    ];
    const { spec, readiness } = deriveOrder({ thread, claims, extractedBy: null, extractedAt: null }, {});
    expect(spec.widthMm).toMatchObject({ status: 'changed', value: 1000 });
    expect(readiness.askCustomer).toContain('waste');
  });
});
