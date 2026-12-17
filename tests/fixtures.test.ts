import { describe, expect, it } from 'vitest';
import { listOrderRefs, loadGolden, loadThread } from '@/lib/orders';

const refs = listOrderRefs();

describe('demo data', () => {
  it('has the seven demo orders', () => {
    expect(refs).toEqual(['HM-1041', 'HM-1042', 'HM-1043', 'HM-1044', 'HM-1045', 'HM-1046', 'HM-1047']);
  });

  it.each(refs)('%s: thread is valid and message ids are unique', (ref) => {
    const thread = loadThread(ref);
    expect(thread.orderRef).toBe(ref);
    const ids = thread.messages.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(refs)('%s: has golden answers for the same order', (ref) => {
    expect(loadGolden(ref).orderRef).toBe(ref);
  });
});
