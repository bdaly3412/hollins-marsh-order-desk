import { buildSpec } from '@/domain/merge';
import { scoreOrder, type Outcome } from '@/domain/evaluation';
import { FIELD_KEYS, FIELD_LABELS } from '@/domain/spec';
import { listOrderRefs, loadGolden, loadOrder } from '@/lib/orders';

const blank = (): Record<Outcome, number> => ({ correct: 0, 'safe-miss': 0, 'confident-wrong': 0 });

function main() {
  const totals = blank();
  const notes: string[] = [];
  console.log('Order     correct  safe-miss  confident-wrong');

  for (const ref of listOrderRefs()) {
    const order = loadOrder(ref);
    if (!order.extractedBy) {
      console.log(`${ref}   no extraction yet (run npm run extract)`);
      continue;
    }
    const spec = buildSpec(order.claims, order.thread.messages);
    const golden = loadGolden(ref);
    const outcomes = scoreOrder(golden, spec);
    const row = blank();
    for (const f of FIELD_KEYS) {
      const o = outcomes[f];
      row[o]++;
      totals[o]++;
      if (o !== 'correct') {
        const e = golden.fields[f];
        notes.push(`${ref} ${FIELD_LABELS[f]}: expected ${e.status} ${e.value ?? ''}, got ${spec[f].status} ${spec[f].value ?? ''} (${o})`);
      }
    }
    console.log(`${ref.padEnd(10)}${String(row.correct).padEnd(9)}${String(row['safe-miss']).padEnd(11)}${row['confident-wrong']}`);
  }

  const n = totals.correct + totals['safe-miss'] + totals['confident-wrong'];
  console.log(`\nTotal: ${totals.correct}/${n} correct, ${totals['safe-miss']} safe misses, ${totals['confident-wrong']} confident-wrong`);
  if (notes.length) console.log(`\nWhere it differed:\n${notes.map((x) => `- ${x}`).join('\n')}`);
}

main();
