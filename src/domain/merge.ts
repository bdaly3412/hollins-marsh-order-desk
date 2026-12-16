import {
  FIELD_KEYS,
  fieldValueSchemas,
  type Claim,
  type Confirmations,
  type FieldKey,
  type FieldStatus,
  type Rejection,
  type Spec,
  type SpecValue,
} from './spec';
import type { Message } from './thread';

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

type Checked = { ok: true; value: SpecValue } | { ok: false; reason: string };

/** The checker. Plain code, no AI: the quote must really be there and the value must be real. */
export function checkClaim(claim: Claim, messages: Message[]): Checked {
  const message = messages.find((m) => m.id === claim.messageId);
  if (!message) return { ok: false, reason: `Points at message ${claim.messageId}, which isn't in this thread.` };
  if (!normalise(message.text).includes(normalise(claim.quote))) {
    return { ok: false, reason: "The quoted words aren't in that message." };
  }
  const parsed = fieldValueSchemas[claim.field].safeParse(claim.value);
  if (!parsed.success) return { ok: false, reason: `"${claim.value}" isn't something we make.` };
  return { ok: true, value: parsed.data as SpecValue };
}

export function buildSpec(claims: Claim[], messages: Message[], confirmations: Confirmations = {}): Spec {
  const sentAt = new Map(messages.map((m) => [m.id, m.sentAt]));
  const spec = {} as Spec;

  for (const field of FIELD_KEYS) {
    const history: Claim[] = [];
    const rejected: Rejection[] = [];
    for (const c of claims.filter((x) => x.field === field)) {
      const checked = checkClaim(c, messages);
      if (checked.ok) history.push({ ...c, value: checked.value });
      else rejected.push({ claim: c, reason: checked.reason });
    }
    history.sort((a, b) => (sentAt.get(a.messageId) ?? '').localeCompare(sentAt.get(b.messageId) ?? ''));
    const latest = history.at(-1) ?? null;

    spec[field] = {
      field,
      status: statusFor(field, latest, history, rejected, confirmations),
      value: latest?.value ?? null,
      evidence: latest,
      history,
      rejected,
    };
  }
  return spec;
}

function statusFor(
  field: FieldKey,
  latest: Claim | null,
  history: Claim[],
  rejected: Rejection[],
  confirmations: Confirmations,
): FieldStatus {
  if (!latest) return rejected.length > 0 ? 'unclear' : 'missing';
  const confirmed = confirmations[field];
  if (confirmed !== undefined && String(confirmed) === String(latest.value)) return 'confirmed';
  if (latest.confidence === 'low') return 'unclear';
  if (new Set(history.map((c) => String(c.value))).size > 1) return 'changed';
  return 'proposed';
}
