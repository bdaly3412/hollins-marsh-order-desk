import Anthropic from '@anthropic-ai/sdk';
import { FIELD_KEYS, extractionSchema, type Claim } from '@/domain/spec';
import type { Thread } from '@/domain/thread';
import { buildSystemPrompt, renderThread } from './prompt';

const RECORD_CLAIMS: Anthropic.Messages.Tool = {
  name: 'record_claims',
  description: 'Record every specification decision found in the conversation.',
  input_schema: {
    type: 'object',
    properties: {
      claims: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string', enum: [...FIELD_KEYS] },
            value: { anyOf: [{ type: 'string' }, { type: 'number' }] },
            quote: { type: 'string' },
            messageId: { type: 'string' },
            confidence: { type: 'string', enum: ['high', 'low'] },
          },
          required: ['field', 'value', 'quote', 'messageId', 'confidence'],
        },
      },
    },
    required: ['claims'],
  },
};

export async function extractWithAnthropic(thread: Thread): Promise<{ claims: Claim[]; model: string }> {
  const model = process.env.HM_MODEL;
  if (!model) throw new Error('Set HM_MODEL in .env.local (see .env.example).');
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  const response = await client.messages.create({
    model,
    max_tokens: 2000,
    system: buildSystemPrompt(),
    tools: [RECORD_CLAIMS],
    tool_choice: { type: 'tool', name: 'record_claims' },
    messages: [{ role: 'user', content: renderThread(thread) }],
  });
  const call = response.content.find((b) => b.type === 'tool_use');
  if (!call || call.type !== 'tool_use') throw new Error(`${thread.orderRef}: the model didn't return any claims.`);
  return { claims: extractionSchema.parse(call.input).claims, model: response.model };
}
