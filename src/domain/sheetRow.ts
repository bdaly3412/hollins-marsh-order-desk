import { formatValue } from './format';
import type { Readiness } from './readiness';
import { FIELD_LABELS, type FieldKey, type Spec } from './spec';
import type { Thread } from './thread';

// A guess at Sam's sheet. Week one: match the real columns.
export const SHEET_COLUMNS = [
  'Order ref', 'Customer', 'Partner', 'Postcode',
  'Width (mm)', 'Depth (mm)', 'Colour', 'Top', 'Basin', 'Taps', 'Waste',
  'Stage', 'Waiting on',
] as const;

export function toSheetRow(thread: Thread, spec: Spec, readiness: Readiness): string[] {
  const cell = (f: FieldKey) => {
    const s = spec[f];
    if (s.value === null) return '';
    const text = formatValue(f, s.value);
    return s.status === 'confirmed' ? text : `${text} (unconfirmed)`;
  };
  const waitingOn = [...readiness.askCustomer.map((f) => FIELD_LABELS[f]), ...readiness.blocking.map((i) => i.title)].join('; ');
  return [
    thread.orderRef, thread.customer, thread.partner?.name ?? '', thread.postcode,
    cell('widthMm'), cell('depthMm'), cell('paintColour'), cell('stoneTop'), cell('basin'), cell('taps'), cell('waste'),
    readiness.stage, waitingOn,
  ];
}

export function toCsv(rows: readonly (readonly string[])[]): string {
  return rows
    .map((row) => row.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(','))
    .join('\n');
}
