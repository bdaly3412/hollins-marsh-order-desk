import { spawnSync } from 'node:child_process';
import { extractionSchema, type Claim } from '@/domain/spec';
import type { Thread } from '@/domain/thread';
import { buildSystemPrompt, renderThread } from './prompt';

// Same prompt, run through the Claude Code CLI on an existing subscription. No API key needed.
export async function extractWithClaudeCli(thread: Thread): Promise<{ claims: Claim[]; model: string }> {
  const prompt = `${buildSystemPrompt()}

Reply with ONLY a JSON object of the form {"claims": [{"field", "value", "quote", "messageId", "confidence"}]} and nothing else.

${renderThread(thread)}`;
  const run = spawnSync('claude', ['-p', '--output-format', 'json'], {
    input: prompt,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    maxBuffer: 10_000_000,
  });
  if (run.status !== 0) throw new Error(`claude exited with ${run.status}: ${run.stderr}`);
  const envelope = JSON.parse(run.stdout) as { result: string };
  const json = envelope.result.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  return { claims: extractionSchema.parse(JSON.parse(json)).claims, model: 'Claude (via Claude Code CLI)' };
}
