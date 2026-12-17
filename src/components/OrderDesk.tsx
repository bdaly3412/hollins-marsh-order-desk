'use client';

import Link from 'next/link';
import { deriveOrder } from '@/domain/derive';
import type { OrderData } from '@/domain/order';
import { SHEET_COLUMNS, toCsv, toSheetRow } from '@/domain/sheetRow';
import { CHANNEL_LABEL } from '@/domain/thread';
import { useConfirmations } from '@/lib/useConfirmations';

export function OrderDesk({ orders }: { orders: OrderData[] }) {
  const { loaded, forOrder, reset } = useConfirmations();
  if (!loaded) return null;

  const rows = orders.map((order) => ({ order, ...deriveOrder(order, forOrder(order.thread.orderRef)) }));
  const recorded = orders.find((o) => o.extractedBy && o.extractedAt);

  function downloadCsv() {
    const csv = toCsv([[...SHEET_COLUMNS], ...rows.map((r) => toSheetRow(r.order.thread, r.spec, r.readiness))]);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orders-for-the-sheet.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-widest text-stone-600">Hollins &amp; Marsh</p>
          <h1 className="text-3xl font-semibold">Order desk</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadCsv} className="rounded border border-stone-400 bg-white px-3 py-2 text-sm hover:bg-stone-50">
            Download rows for the Google Sheet
          </button>
          <button onClick={reset} className="px-3 py-2 text-sm text-stone-600 underline">
            Reset demo
          </button>
        </div>
      </header>

      <p className="mt-3 max-w-3xl text-sm text-stone-600">
        A prototype with made-up customers.{' '}
        {recorded
          ? `The AI suggestions were recorded with ${recorded.extractedBy} on ${new Date(recorded.extractedAt!).toLocaleDateString('en-GB')}.`
          : 'No AI suggestions recorded yet.'}{' '}
        Nothing counts until someone on the team confirms it.
      </p>

      <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
        <thead className="text-stone-600">
          <tr>
            <th className="py-2 pl-2 font-normal">Order</th>
            <th>Customer</th>
            <th>Came in by</th>
            <th>Stage</th>
            <th>Ask the customer</th>
            <th>Team to check</th>
            <th>Problems</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ order, issues, readiness }) => {
            const t = order.thread;
            const channels = [...new Set(t.messages.map((m) => CHANNEL_LABEL[m.channel]))].join(', ');
            const blocking = issues.filter((i) => i.severity === 'blocking').map((i) => i.title);
            return (
              <tr key={t.orderRef} className="border-t border-stone-200 bg-white hover:bg-stone-50">
                <td className="py-3 pl-2 font-medium">
                  <Link href={`/orders/${t.orderRef}`} className="underline underline-offset-2">{t.orderRef}</Link>
                </td>
                <td>
                  {t.customer}
                  {t.partner && <span className="block text-xs text-stone-600">via {t.partner.name}</span>}
                </td>
                <td>{channels}</td>
                <td>{readiness.stage}</td>
                <td>{readiness.askCustomer.length || '–'}</td>
                <td>{readiness.toConfirm.length || '–'}</td>
                <td>{blocking.join(', ') || '–'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </main>
  );
}
