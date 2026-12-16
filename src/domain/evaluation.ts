import { z } from 'zod';
import { FIELD_KEYS, type FieldKey, type FieldState, type Spec } from './spec';

const expectedSchema = z.object({
  status: z.enum(['known', 'unclear', 'missing']),
  value: z.union([z.string(), z.number()]).nullable(),
});
export type Expected = z.infer<typeof expectedSchema>;

export const goldenSchema = z.object({
  orderRef: z.string(),
  fields: z.object({
    widthMm: expectedSchema,
    depthMm: expectedSchema,
    paintColour: expectedSchema,
    stoneTop: expectedSchema,
    basin: expectedSchema,
    taps: expectedSchema,
    waste: expectedSchema,
  }),
});
export type Golden = z.infer<typeof goldenSchema>;

// Not all mistakes are equal. A safe miss costs a minute; a confident wrong answer can cost a remake.
export type Outcome = 'correct' | 'safe-miss' | 'confident-wrong';

export function scoreField(expected: Expected, state: FieldState): Outcome {
  const asserted = state.status === 'proposed' || state.status === 'changed';
  if (expected.status === 'known') {
    if (asserted && String(state.value) === String(expected.value)) return 'correct';
    return asserted ? 'confident-wrong' : 'safe-miss';
  }
  return asserted ? 'confident-wrong' : 'correct';
}

export function scoreOrder(golden: Golden, spec: Spec): Record<FieldKey, Outcome> {
  const result = {} as Record<FieldKey, Outcome>;
  for (const f of FIELD_KEYS) result[f] = scoreField(golden.fields[f], spec[f]);
  return result;
}
