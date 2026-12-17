'use client';

import Link from 'next/link';
import { deriveOrder } from '@/domain/derive';
import { formatValue } from '@/domain/format';
import type { OrderData } from '@/domain/order';
import { FIELD_KEYS, FIELD_LABELS } from '@/domain/spec';
import { useConfirmations } from '@/lib/useConfirmations';

export function JobCard({ order }: { order: OrderData }) {
  const { loaded, forOrder } = useConfirmations();
  if (!loaded) return null;
  const t = order.thread;
  const { spec, issues, readiness } = deriveOrder(order, forOrder(t.orderRef));

  if (!readiness.ready) {
    const outstanding = [...readiness.askCustomer, ...readiness.toConfirm].map((f) => FIELD_LABELS[f]);
    return (
      <main className="mx-auto max-w-2xl p-8">
        <h1 className="text-2xl font-semibold">This job card isn&apos;t ready yet</h1>
        <p className="mt-3">
          {t.orderRef} still needs: {outstanding.join(', ') || 'nothing'}
          {readiness.blocking.length > 0 && `, and ${readiness.blocking.length} problem(s) sorting out`}.
        </p>
        <p className="mt-3 text-stone-600">That&apos;s deliberate: the workshop only gets a card for a spec a person has confirmed.</p>
        <Link href={`/orders/${t.orderRef}`} className="mt-6 inline-block underline">Back to the order</Link>
      </main>
    );
  }

  const notes = issues.filter((i) => i.severity === 'warning');
  return (
    <main className="mx-auto max-w-3xl bg-white p-10 print:p-0">
      <div className="no-print mb-6 flex justify-between">
        <Link href={`/orders/${t.orderRef}`} className="underline">Back to the order</Link>
        <button onClick={() => window.print()} className="rounded bg-stone-900 px-4 py-2 text-sm text-white">Print</button>
      </div>
      <header className="flex justify-between border-b-2 border-stone-900 pb-4">
        <div>
          <p className="text-sm uppercase tracking-widest">Hollins &amp; Marsh · Job card</p>
          <h1 className="text-3xl font-semibold">{t.orderRef}</h1>
        </div>
        <div className="text-right text-sm">
          <p>{t.customer}</p>
          <p>{t.postcode}</p>
          {t.partner && <p>Partner: {t.partner.name}</p>}
        </div>
      </header>
      <table className="mt-6 w-full text-left">
        <tbody>
          {FIELD_KEYS.map((f) => (
            <tr key={f} className="border-b border-stone-200">
              <th className="w-1/3 py-2 pr-4 font-normal text-stone-600">{FIELD_LABELS[f]}</th>
              <td className="py-2 font-medium">{formatValue(f, spec[f].value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {notes.length > 0 && (
        <section className="mt-6">
          <h2 className="font-semibold">Workshop notes</h2>
          <ul className="mt-2 list-disc pl-5">
            {notes.map((n) => <li key={n.ruleId}>{n.message}</li>)}
          </ul>
        </section>
      )}
      <section className="mt-12 grid grid-cols-3 gap-6 text-sm">
        {['Carcass built', 'Painted', 'Top fitted'].map((stage) => (
          <div key={stage}>
            <p>{stage}</p>
            <div className="mt-8 border-b border-stone-400" />
            <p className="mt-1 text-xs text-stone-600">Initials and date</p>
          </div>
        ))}
      </section>
    </main>
  );
}
