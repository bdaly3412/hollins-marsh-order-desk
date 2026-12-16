import type { Issue } from './rules';
import { FIELD_KEYS, type FieldKey, type Spec } from './spec';

export type Stage = 'Ready to quote' | 'Waiting on customer' | 'Needs a team check';

export interface Readiness {
  ready: boolean;
  stage: Stage;
  askCustomer: FieldKey[]; // missing or unclear: only the customer can answer
  toConfirm: FieldKey[]; // found, needs a person to check
  blocking: Issue[];
}

export function assessReadiness(spec: Spec, issues: Issue[]): Readiness {
  const blocking = issues.filter((i) => i.severity === 'blocking');
  const askCustomer = FIELD_KEYS.filter((f) => spec[f].status === 'missing' || spec[f].status === 'unclear');
  const toConfirm = FIELD_KEYS.filter((f) => spec[f].status === 'proposed' || spec[f].status === 'changed');
  const ready = askCustomer.length === 0 && toConfirm.length === 0 && blocking.length === 0;
  const stage: Stage = ready
    ? 'Ready to quote'
    : askCustomer.length > 0 || blocking.length > 0
      ? 'Waiting on customer'
      : 'Needs a team check';
  return { ready, stage, askCustomer, toConfirm, blocking };
}
