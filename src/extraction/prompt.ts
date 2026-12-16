import { BASINS, PAINT_COLOURS, STONE_TOPS, TAPS, WASTES, type CatalogueItem } from '@/domain/catalogue';
import type { Thread } from '@/domain/thread';

const list = (title: string, items: readonly CatalogueItem[]) =>
  `${title}:\n` +
  items.map((i) => `- ${i.id}: ${i.name}${i.aliases.length ? ` (also called: ${i.aliases.join(', ')})` : ''}`).join('\n');

export function buildSystemPrompt(): string {
  return `You read customer conversations for Hollins & Marsh, a UK maker of made-to-measure bathroom vanity units.
Your job is to find what has been decided about one order, and record each decision as a claim with the exact words that support it.

Fields:
- widthMm: unit width in millimetres, as a whole number.
- depthMm: unit depth in millimetres, as a whole number.
- paintColour, stoneTop, basin, taps, waste: one of the ids in the catalogue below.

${list('Paint colours (paintColour)', PAINT_COLOURS)}

${list('Stone tops (stoneTop)', STONE_TOPS)}

${list('Basins (basin)', BASINS)}

${list('Taps (taps)', TAPS)}

${list('Wastes (waste)', WASTES)}

Rules:
1. Only record something the customer, or their designer, has said they want, or has agreed to when the team suggested it. A team suggestion on its own is not a decision.
2. Phone call notes are written by the team but record what the customer said. Treat them as the customer's words.
3. "quote" must be copied exactly, character for character, from the message you cite in "messageId". Use the fewest words that show the decision. If the decision is an agreement such as "Yes that's fine", quote the agreement and cite that message.
4. If someone changes their mind, record both the old and the new claim. Do not resolve it yourself.
5. Use confidence "low" when the person is hedging, undecided, or only asking a question ("maybe", "thinking about", "do you do...?"). Otherwise use "high".
6. If a field isn't mentioned, leave it out. Never guess to fill a gap.
7. If what they want isn't in the catalogue, leave it out.
8. Convert sizes to millimetres: "80cm" is 800.`;
}

export function renderThread(thread: Thread): string {
  const header = `Order ${thread.orderRef}. Customer: ${thread.customer}. Partner: ${
    thread.partner ? `${thread.partner.name} (${thread.partner.contact})` : 'none'
  }.`;
  const body = thread.messages
    .map((m) => `[${m.id}] ${m.sentAt.slice(0, 16).replace('T', ' ')} · ${m.channel} · ${m.from} (${m.author})\n${m.text}`)
    .join('\n\n');
  return `${header}\n\n${body}`;
}
