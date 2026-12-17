import type { Issue } from './rules';
import { FIELD_KEYS, FIELD_LABELS, type FieldKey, type Spec } from './spec';
import type { Thread } from './thread';

// A template, not an LLM: customers see exactly what the team expects them to see.
const QUESTIONS: Record<FieldKey, string> = {
  widthMm: 'How wide would you like the unit, in millimetres? A wall-to-wall measurement helps.',
  depthMm: 'How deep should it be? Most people go for 460mm or 500mm.',
  paintColour: 'Which paint colour would you like? I can post colour cards if that helps.',
  stoneTop: 'Which stone would you like for the top?',
  basin: 'Which basin would you like: undermount (sits under the stone) or countertop (sits on top)?',
  taps: 'Which taps would you like?',
  waste: "Would you like the waste in brass or chrome? I'll make sure it suits the basin.",
};

export function draftChase(thread: Thread, spec: Spec, issues: Issue[], signOff = 'The Hollins & Marsh team'): string | null {
  const questions: string[] = [];

  for (const field of FIELD_KEYS) {
    const state = spec[field];
    if (state.status === 'missing') questions.push(QUESTIONS[field]);
    if (state.status === 'unclear') {
      const source = thread.messages.find((m) => m.id === state.evidence?.messageId);
      const canQuote = state.evidence && source && source.from !== 'team';
      questions.push(
        canQuote
          ? `You mentioned "${state.evidence!.quote}". Can I take that as your ${FIELD_LABELS[field].toLowerCase()}?`
          : QUESTIONS[field],
      );
    }
  }
  for (const issue of issues) questions.push(issue.question);
  if (questions.length === 0) return null;

  const firstName = (thread.partner?.contact ?? thread.customer).split(' ')[0];
  const one = questions.length === 1;
  return [
    `Hi ${firstName},`,
    '',
    `Thanks for getting in touch. Before I can put the quote together I just need to check ${one ? 'one thing' : 'a few things'}:`,
    '',
    ...questions.map((q, i) => (one ? q : `${i + 1}. ${q}`)),
    '',
    `Once I've got ${one ? 'this' : 'these'} I'll send the quote straight over.`,
    '',
    'Thanks,',
    signOff,
  ].join('\n');
}
