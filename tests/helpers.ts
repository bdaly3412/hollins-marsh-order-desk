import { FIELD_KEYS, type Claim, type FieldKey, type Spec, type SpecValue } from '@/domain/spec';
import type { Message, Thread } from '@/domain/thread';

export function msg(id: string, sentAt: string, text: string, from: Message['from'] = 'customer'): Message {
  return { id, channel: 'email', from, author: from === 'team' ? 'Ellie (H&M)' : 'Jo Bloggs', sentAt, text };
}

export function claim(
  field: FieldKey,
  value: SpecValue,
  messageId: string,
  quote: string,
  confidence: 'high' | 'low' = 'high',
): Claim {
  return { field, value, messageId, quote, confidence };
}

/** A spec where the given fields are "proposed" and everything else is "missing". */
export function specWith(values: Partial<Record<FieldKey, SpecValue>>): Spec {
  const spec = {} as Spec;
  for (const field of FIELD_KEYS) {
    const value = values[field] ?? null;
    spec[field] = { field, status: value === null ? 'missing' : 'proposed', value, evidence: null, history: [], rejected: [] };
  }
  return spec;
}

export function confirmAll(spec: Spec): Spec {
  const copy = { ...spec };
  for (const field of FIELD_KEYS) copy[field] = { ...copy[field], status: 'confirmed' };
  return copy;
}

export function threadWith(messages: Message[], partner: Thread['partner'] = null): Thread {
  return { orderRef: 'HM-9999', customer: 'Jo Bloggs', partner, postcode: 'BS1 1AA', messages };
}

/** A spec that passes every rule. */
export const GOOD = {
  widthMm: 800,
  depthMm: 460,
  paintColour: 'marsh-green',
  stoneTop: 'carrara-marble',
  basin: 'ellis-500',
  taps: 'hale-mono-brass',
  waste: 'click-slotted-brass',
} as const;
