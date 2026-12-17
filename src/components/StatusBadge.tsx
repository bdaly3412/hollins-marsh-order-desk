import type { FieldStatus } from '@/domain/spec';

// Words and colour together, never colour alone.
const STYLES: Record<FieldStatus, { label: string; className: string }> = {
  missing: { label: 'Not given', className: 'bg-stone-100 text-stone-700 ring-stone-300' },
  unclear: { label: 'Unclear', className: 'bg-amber-50 text-amber-900 ring-amber-300' },
  changed: { label: 'Changed', className: 'bg-sky-50 text-sky-900 ring-sky-300' },
  proposed: { label: 'Check and confirm', className: 'bg-white text-stone-800 ring-stone-400' },
  confirmed: { label: 'Confirmed', className: 'bg-emerald-50 text-emerald-900 ring-emerald-300' },
};

export function StatusBadge({ status }: { status: FieldStatus }) {
  const s = STYLES[status];
  return <span className={`whitespace-nowrap rounded px-2 py-0.5 text-xs ring-1 ${s.className}`}>{s.label}</span>;
}
