import { buildSpec } from './merge';
import type { OrderData } from './order';
import { assessReadiness } from './readiness';
import { checkRules } from './rules';
import type { Confirmations } from './spec';

export function deriveOrder(order: OrderData, confirmations: Confirmations) {
  const spec = buildSpec(order.claims, order.thread.messages, confirmations);
  const issues = checkRules(spec);
  return { spec, issues, readiness: assessReadiness(spec, issues) };
}
