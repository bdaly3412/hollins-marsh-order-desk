import fs from 'node:fs';
import path from 'node:path';
import { buildSpec } from '@/domain/merge';
import { FIELD_KEYS } from '@/domain/spec';
import { extractWithAnthropic } from '@/extraction/anthropic';
import { extractWithClaudeCli } from '@/extraction/claudeCli';
import { extractionPath, listOrderRefs, loadThread } from '@/lib/orders';

async function main() {
  const extractor = process.env.EXTRACTOR === 'anthropic' ? extractWithAnthropic : extractWithClaudeCli;
  const refs = process.argv.slice(2).length ? process.argv.slice(2) : listOrderRefs();

  for (const ref of refs) {
    const thread = loadThread(ref);
    const { claims, model } = await extractor(thread);
    const out = { orderRef: ref, model, extractedAt: new Date().toISOString(), claims };
    fs.mkdirSync(path.dirname(extractionPath(ref)), { recursive: true });
    fs.writeFileSync(extractionPath(ref), JSON.stringify(out, null, 2) + '\n');

    const spec = buildSpec(claims, thread.messages);
    const thrownOut = FIELD_KEYS.reduce((n, f) => n + spec[f].rejected.length, 0);
    console.log(`${ref}: ${claims.length} claims, ${thrownOut} thrown out by the checker`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
