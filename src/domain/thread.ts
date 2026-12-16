import { z } from 'zod';

export const messageSchema = z.object({
  id: z.string(),
  channel: z.enum(['email', 'whatsapp', 'instagram', 'phone']),
  from: z.enum(['customer', 'partner', 'team']),
  author: z.string(),
  sentAt: z.string().datetime(),
  text: z.string(),
});

export const threadSchema = z.object({
  orderRef: z.string().regex(/^HM-\d{4}$/),
  customer: z.string(),
  partner: z.object({ name: z.string(), contact: z.string() }).nullable(),
  postcode: z.string(),
  messages: z.array(messageSchema).min(1),
});

export type Message = z.infer<typeof messageSchema>;
export type Thread = z.infer<typeof threadSchema>;
export type Channel = Message['channel'];

export const CHANNEL_LABEL: Record<Channel, string> = {
  email: 'Email',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  phone: 'Phone notes',
};
