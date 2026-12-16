import { z } from 'zod';
import { BASINS, PAINT_COLOURS, STONE_TOPS, TAPS, WASTES, type CatalogueItem } from './catalogue';

// The things that change from one made-to-measure order to the next (from Sam's email).
export const FIELD_KEYS = ['widthMm', 'depthMm', 'paintColour', 'stoneTop', 'basin', 'taps', 'waste'] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

export const FIELD_LABELS: Record<FieldKey, string> = {
  widthMm: 'Width',
  depthMm: 'Depth',
  paintColour: 'Paint colour',
  stoneTop: 'Stone top',
  basin: 'Basin',
  taps: 'Taps',
  waste: 'Waste',
};

export type SpecValue = string | number;

const oneOf = (items: readonly CatalogueItem[]) => z.enum(items.map((i) => i.id) as [string, ...string[]]);

// Sizes accept "800" as well as 800. Range checks live in the rules, so an
// odd size is shown to a person rather than silently thrown away.
export const fieldValueSchemas: Record<FieldKey, z.ZodTypeAny> = {
  widthMm: z.coerce.number().int().positive(),
  depthMm: z.coerce.number().int().positive(),
  paintColour: oneOf(PAINT_COLOURS),
  stoneTop: oneOf(STONE_TOPS),
  basin: oneOf(BASINS),
  taps: oneOf(TAPS),
  waste: oneOf(WASTES),
};

/** One thing the AI says it found, with the words that back it up. */
export const claimSchema = z.object({
  field: z.enum(FIELD_KEYS),
  value: z.union([z.string(), z.number()]),
  quote: z.string().min(1),
  messageId: z.string().min(1),
  confidence: z.enum(['high', 'low']),
});
export type Claim = z.infer<typeof claimSchema>;

export const extractionSchema = z.object({ claims: z.array(claimSchema) });

export const recordedExtractionSchema = z.object({
  orderRef: z.string(),
  model: z.string(),
  extractedAt: z.string(),
  claims: z.array(claimSchema),
});

export type FieldStatus = 'missing' | 'unclear' | 'changed' | 'proposed' | 'confirmed';

export interface Rejection {
  claim: Claim;
  reason: string;
}

export interface FieldState {
  field: FieldKey;
  status: FieldStatus;
  value: SpecValue | null;
  evidence: Claim | null; // the claim the current value comes from
  history: Claim[]; // every accepted claim, oldest first
  rejected: Rejection[]; // claims the checker threw out, and why
}

export type Spec = Record<FieldKey, FieldState>;

/** What a person on the team has ticked, per field. */
export type Confirmations = Partial<Record<FieldKey, SpecValue>>;
