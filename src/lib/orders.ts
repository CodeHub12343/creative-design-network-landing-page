import { site } from '@/config/site';

import { notifyOwner, notificationChannels } from './notify';
import {
  buildPayment,
  newJob,
  orderReference,
  priceOrder,
  type Order,
  type OrderInput,
} from './order-types';
import { getStore } from './store';
import { stripeLive } from './stripe';

/**
 * Order submission — server only (it reaches the store and the network).
 *
 * An order exists once it is stored; a notification failure is reported, never
 * hidden, and never turns a stored order into a fake failure. A repeat with the
 * same idempotency key returns the original order instead of creating a second.
 */

export * from './order-types';

export interface SubmitResult {
  ok: boolean;
  order?: Order;
  duplicate?: boolean;
  /** True when the order is stored but nobody has been told yet. */
  notificationPending?: boolean;
  missing?: string[];
  message: string;
}

export async function submitOrder(input: OrderInput, currency: string): Promise<SubmitResult> {
  const store = getStore();
  const key = input.idempotencyKey?.trim() || '';

  if (key) {
    const existing = await store.findByIdempotencyKey(key);
    if (existing) {
      return {
        ok: true,
        order: existing,
        duplicate: true,
        message: 'This order was already received.',
      };
    }
  }

  const priced = priceOrder(input);
  const now = new Date();

  const order: Order = {
    ...input,
    idempotencyKey: key || orderReference(now),
    reference: orderReference(now),
    serviceName: priced.serviceName,
    packageName: priced.packageName,
    extraNames: priced.extraNames,
    amount: priced.amount,
    currency,
    quoteOnly: priced.quoteOnly,
    status: priced.quoteOnly ? 'quoting' : 'received',
    submittedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    /*
     * Built from the config, never from the page: the customer picks a plan
     * id and the server decides what it costs and when each part falls due.
     */
    payment: buildPayment(input.paymentPlanId ?? null, priced.amount, {
      provider: stripeLive() ? 'stripe' : null,
      live: stripeLive(),
    }),
    job: newJob(),
  };

  const stored = await store.create(order);

  if (!stored) {
    return {
      ok: false,
      missing: [`order storage (current driver: ${store.name})`],
      message:
        'The order was validated and priced but could not be saved, so it has not been accepted. Nothing was sent.',
    };
  }

  const money = order.amount === null ? 'Quote' : `${currency}${order.amount.toLocaleString('en-US')}`;
  const summary = [
    `New order ${order.reference}`,
    `${order.serviceName}${order.packageName ? ` — ${order.packageName}` : ''}`,
    order.extraNames.length ? `Extras: ${order.extraNames.join(', ')}` : 'Extras: none',
    `Amount: ${money}`,
    order.payment ? `Payment plan: ${order.payment.planName}` : 'Payment: against the quote',
    ...(order.payment
      ? order.payment.schedule.map(
          (row) => `  ${row.label}: ${currency}${row.amount.toLocaleString('en-US')} — ${row.due}`,
        )
      : []),
    `Timeline: ${order.timeline}`,
    `From: ${order.name} <${order.email}>`,
    '',
    order.brief,
  ].join('\n');

  const notice = await notifyOwner(`New order ${order.reference} — ${order.serviceName}`, summary, {
    reference: order.reference,
    service: order.serviceName,
    package: order.packageName,
    extras: order.extraNames,
    amount: order.amount,
    currency,
    timeline: order.timeline,
    name: order.name,
    email: order.email,
    brief: order.brief,
    submittedAt: order.submittedAt,
  });

  const notificationPending = notice.delivered.length === 0;

  if (notificationPending) {
    // The order is safe in the store; say so in the log rather than failing the customer.
    console.warn(
      `[orders] ${order.reference} stored but not delivered.`,
      notice.configured
        ? `Channels failed: ${notice.failed.map((f) => `${f.channel} (${f.reason})`).join(', ')}`
        : 'No notification channel configured (ORDER_NOTIFY_WEBHOOK or RESEND_API_KEY).',
    );
  }

  return {
    ok: true,
    order,
    notificationPending,
    missing: notificationPending
      ? notice.configured
        ? notice.failed.map((f) => `${f.channel}: ${f.reason}`)
        : ['a notification channel: ORDER_NOTIFY_WEBHOOK or RESEND_API_KEY']
      : undefined,
    message: 'Order received.',
  };
}

export function storeName(): string {
  return getStore().name;
}

export function configuredChannels(): string[] {
  return notificationChannels();
}
