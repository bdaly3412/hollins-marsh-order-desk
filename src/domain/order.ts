import type { Claim } from './spec';
import type { Thread } from './thread';

export interface OrderData {
  thread: Thread;
  claims: Claim[];
  extractedBy: string | null;
  extractedAt: string | null;
}
