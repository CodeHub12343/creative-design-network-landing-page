/**
 * Owner notification — how a new order or enquiry reaches the developer.
 *
 * Two transports, both optional and both plain HTTP (no extra dependencies):
 *
 *   ORDER_NOTIFY_WEBHOOK   POST the payload as JSON (Slack, Discord, Zapier,
 *                          n8n, your own endpoint)
 *   RESEND_API_KEY + ORDER_NOTIFY_EMAIL + ORDER_FROM_EMAIL
 *                          send an email through Resend's HTTP API
 *
 * Delivery never decides whether an order is accepted: once the order is
 * stored it exists, and a failed notification is reported rather than hidden.
 */

export interface NotifyResult {
  delivered: string[];
  failed: { channel: string; reason: string }[];
  configured: boolean;
}

async function postWebhook(url: string, payload: unknown): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`webhook responded ${response.status}`);
  }
}

async function sendEmail(subject: string, text: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFY_EMAIL;
  const from = process.env.ORDER_FROM_EMAIL;
  if (!key || !to || !from) throw new Error('missing RESEND_API_KEY, ORDER_NOTIFY_EMAIL or ORDER_FROM_EMAIL');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, text }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`resend responded ${response.status}`);
  }
}

export function notificationChannels(): string[] {
  const channels: string[] = [];
  if (process.env.ORDER_NOTIFY_WEBHOOK) channels.push('webhook');
  if (process.env.RESEND_API_KEY && process.env.ORDER_NOTIFY_EMAIL && process.env.ORDER_FROM_EMAIL) {
    channels.push('email');
  }
  return channels;
}

export async function notifyOwner(subject: string, summary: string, payload: unknown): Promise<NotifyResult> {
  const result: NotifyResult = { delivered: [], failed: [], configured: false };
  const channels = notificationChannels();
  result.configured = channels.length > 0;

  await Promise.all(
    channels.map(async (channel) => {
      try {
        if (channel === 'webhook') {
          await postWebhook(process.env.ORDER_NOTIFY_WEBHOOK as string, { subject, summary, ...(payload as object) });
        } else {
          await sendEmail(subject, summary);
        }
        result.delivered.push(channel);
      } catch (error) {
        result.failed.push({ channel, reason: error instanceof Error ? error.message : 'unknown error' });
      }
    }),
  );

  return result;
}
