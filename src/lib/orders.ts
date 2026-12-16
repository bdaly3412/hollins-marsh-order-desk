import fs from 'node:fs';
import path from 'node:path';
import { goldenSchema, type Golden } from '@/domain/evaluation';
import type { OrderData } from '@/domain/order';
import { recordedExtractionSchema } from '@/domain/spec';
import { threadSchema, type Thread } from '@/domain/thread';

const DATA_DIR = path.join(process.cwd(), 'data');
const readJson = (...parts: string[]) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, ...parts), 'utf8'));

export function listOrderRefs(): string[] {
  return fs
    .readdirSync(path.join(DATA_DIR, 'threads'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .sort();
}

export function loadThread(ref: string): Thread {
  return threadSchema.parse(readJson('threads', `${ref}.json`));
}

export function loadGolden(ref: string): Golden {
  return goldenSchema.parse(readJson('golden', `${ref}.json`));
}

export function extractionPath(ref: string): string {
  return path.join(DATA_DIR, 'extractions', `${ref}.json`);
}

export function loadOrder(ref: string): OrderData {
  const thread = loadThread(ref);
  if (!fs.existsSync(extractionPath(ref))) return { thread, claims: [], extractedBy: null, extractedAt: null };
  const recorded = recordedExtractionSchema.parse(readJson('extractions', `${ref}.json`));
  return { thread, claims: recorded.claims, extractedBy: recorded.model, extractedAt: recorded.extractedAt };
}

export function loadAllOrders(): OrderData[] {
  return listOrderRefs().map(loadOrder);
}
