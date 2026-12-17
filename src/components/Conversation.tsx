'use client';

import { useEffect, useRef } from 'react';
import { CHANNEL_LABEL, type Message } from '@/domain/thread';

export type Highlight = { messageId: string; quote: string } | null;

function when(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London',
  });
}

function Marked({ text, quote }: { text: string; quote: string }) {
  const i = text.toLowerCase().indexOf(quote.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-amber-200 px-0.5">{text.slice(i, i + quote.length)}</mark>
      {text.slice(i + quote.length)}
    </>
  );
}

export function Conversation({ messages, highlight }: { messages: Message[]; highlight: Highlight }) {
  const items = useRef<Record<string, HTMLLIElement | null>>({});

  useEffect(() => {
    if (highlight) items.current[highlight.messageId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [highlight]);

  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-600">Conversation, all channels</h2>
      <ol className="space-y-3">
        {messages.map((m) => {
          const lit = highlight?.messageId === m.id;
          return (
            <li
              key={m.id}
              ref={(el) => {
                items.current[m.id] = el;
              }}
              className={`rounded-lg p-4 ring-1 ${m.from === 'team' ? 'bg-stone-100 ring-stone-200' : 'bg-white ring-stone-300'} ${lit ? 'ring-2 ring-emerald-700' : ''}`}
            >
              <p className="text-xs text-stone-600">
                {CHANNEL_LABEL[m.channel]} · {m.author} · {when(m.sentAt)}
              </p>
              <p className="mt-2 whitespace-pre-line text-sm">{lit ? <Marked text={m.text} quote={highlight!.quote} /> : m.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
