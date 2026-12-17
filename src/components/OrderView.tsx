'use client';

import Link from 'next/link';
import { useState } from 'react';
import { draftChase } from '@/domain/chase';
import { deriveOrder } from '@/domain/derive';
import { formatValue } from '@/domain/format';
import type { OrderData } from '@/domain/order';
import { FIELD_KEYS, FIELD_LABELS } from '@/domain/spec';
import { useConfirmations } from '@/lib/useConfirmations';
import { Conversation, type Highlight } from './Conversation';
import { StatusBadge } from './StatusBadge';

export function OrderView({ order }: { order: OrderData }) {
  const ref = order.thread.orderRef;
  const { loaded, forOrder, confirm, unconfirm } = useConfirmations();
  const [highlight, setHighlight] = useState<Highlight>(null);
  const [copied, setCopied] = useState(false);
  if (!loaded) return null;

  const { spec, issues, readiness } = deriveOrder(order, forOrder(ref));
  const chase = draftChase(order.thread, spec, issues);

  return (
    <main className="mx-auto max-w-7xl p-6">
      <Link href="/" className="text-sm text-stone-600 underline">All orders</Link>
      <header className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{ref} · {order.thread.customer}</h1>
          {order.thread.partner && (
            <p className="text-sm text-stone-600">Via {order.thread.partner.name} ({order.thread.partner.contact})</p>
          )}
        </div>
        <p className="rounded bg-white px-3 py-1 text-sm ring-1 ring-stone-300">{readiness.stage}</p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <Conversation messages={order.thread.messages} highlight={highlight} />

        <div className="space-y-8">
          <section>
            <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-stone-600">Spec</h2>
            <p className="mb-3 text-xs text-stone-600">Click a quote to see where it came from. Confirm each line once you&apos;re happy.</p>
            <ul className="divide-y divide-stone-200 rounded-lg bg-white px-4 ring-1 ring-stone-300">
              {FIELD_KEYS.map((field) => {
                const s = spec[field];
                const now = formatValue(field, s.value);
                const earlier = [...new Set(s.history.slice(0, -1).map((c) => formatValue(field, c.value)))].filter((v) => v !== now);
                return (
                  <li key={field} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-stone-600">{FIELD_LABELS[field]}</p>
                        <p className={s.status === 'unclear' ? 'font-medium italic text-stone-600' : 'font-medium'}>
                          {s.status === 'unclear' && s.value !== null ? 'Maybe: ' : ''}
                          {formatValue(field, s.value)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={s.status} />
                        {s.value !== null && s.status !== 'confirmed' && s.status !== 'unclear' && (
                          <button
                            onClick={() => confirm(ref, field, s.value!)}
                            className="rounded bg-emerald-800 px-3 py-1 text-sm text-white hover:bg-emerald-900"
                          >
                            Confirm
                          </button>
                        )}
                        {s.status === 'confirmed' && (
                          <button onClick={() => unconfirm(ref, field)} className="text-sm text-stone-600 underline">Undo</button>
                        )}
                      </div>
                    </div>
                    {s.evidence && (
                      <button
                        onClick={() => setHighlight({ messageId: s.evidence!.messageId, quote: s.evidence!.quote })}
                        className="mt-1 text-left text-sm text-stone-600 hover:text-stone-900"
                      >
                        &ldquo;{s.evidence.quote}&rdquo; <span className="underline">show me</span>
                      </button>
                    )}
                    {earlier.length > 0 && (
                      <p className="mt-1 text-xs text-sky-900">
                        Earlier: {earlier.join(', ')}
                      </p>
                    )}
                    {s.rejected.map((r, i) => (
                      <p key={i} className="mt-1 text-xs text-amber-900">
                        Ignored an AI suggestion of &ldquo;{String(r.claim.value)}&rdquo;: {r.reason}
                      </p>
                    ))}
                  </li>
                );
              })}
            </ul>
          </section>

          {issues.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-600">Things that won&apos;t work as asked</h2>
              <ul className="space-y-2">
                {issues.map((i) => (
                  <li key={i.ruleId} className={`rounded-lg p-3 text-sm ring-1 ${i.severity === 'blocking' ? 'bg-red-50 ring-red-200' : 'bg-amber-50 ring-amber-200'}`}>
                    <span className="font-medium">{i.severity === 'blocking' ? 'Must fix: ' : 'Check: '}{i.title}.</span> {i.message}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {chase && (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-600">Draft message to send</h2>
              <textarea readOnly value={chase} rows={chase.split('\n').length + 1} className="w-full rounded-lg border border-stone-300 bg-white p-3 text-sm [field-sizing:content]" />
              <div className="mt-2 flex items-center gap-3">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(chase);
                    setCopied(true);
                  }}
                  className="rounded border border-stone-400 bg-white px-3 py-1 text-sm hover:bg-stone-50"
                >
                  {copied ? 'Copied' : 'Copy message'}
                </button>
                <p className="text-xs text-stone-600">Nothing is sent for you. Read it, change it, send it the usual way.</p>
              </div>
            </section>
          )}

          <section>
            {readiness.ready ? (
              <Link href={`/orders/${ref}/job-card`} className="inline-block rounded bg-stone-900 px-4 py-2 text-sm text-white">
                Open the job card
              </Link>
            ) : (
              <p className="text-sm text-stone-600">The job card unlocks once every line is confirmed and nothing needs fixing.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
