import { NextResponse } from 'next/server';
import type Stripe from 'stripe';

import { paymentOf, type Order } from '@/lib/order-types';
import { notifyOwner } from '@/lib/notify';
import { getStore } from '@/lib/store';
import { getStripe, stripeConfigured, webhookConfigured } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/webhooks/stripe — the only place in this codebase where money is
 * marked as received by anything other than a person.
 *
 * Three rules hold it together:
 *
 * 1. The signature is verified against STRIPE_WEBHOOK_SECRET before the body
 *    is read as anything but text. An unsigned or badly signed POST changes
 *    nothing, whatever it claims to be.
 * 2. It is idempotent. Stripe retries, and sends more than one event for the
 *    same money; an instalment already marked paid is left exactly as it is,
 *    original timestamp included.
 * 3. If the order cannot be saved, this returns 500 so Stripe retries later.
 *    A 200 here means the payment is recorded — never "we got the message".
 */

interface Handled {
  status: number;
  message: string;
}

async function markPaid(
  reference: string,
  instalmentId: string,
  paymentIntentId: string | null,
  paidAtIso: string,
): Promise<Handled> {
  const store = getStore();
  const order = await store.get(reference);

  if (!order) {
    /*
     * Nothing to attach the money to. 200, because retrying will not conjure
     * the order up — but loud in the log, because this should never happen.
     */
    console.error(`[stripe] paid event for unknown order ${reference} (${instalmentId}).`);
    return { status: 200, message: 'No such order; nothing recorded.' };
  }

  const payment = paymentOf(order);
  if (!payment) {
    console.error(`[stripe] paid event for ${reference} which has no payment schedule.`);
    return { status: 200, message: 'Order has no schedule; nothing recorded.' };
  }

  const instalment = payment.schedule.find((row) => row.id === instalmentId);
  if (!instalment) {
    console.error(`[stripe] paid event for ${reference} names unknown instalment ${instalmentId}.`);
    return { status: 200, message: 'No such instalment; nothing recorded.' };
  }

  if (instalment.paidAt) {
    /* Already recorded — a retry or a second event for the same money. */
    return { status: 200, message: 'Already recorded.' };
  }

  const updated = await store.update(reference, {
    payment: {
      ...payment,
      schedule: payment.schedule.map((row) =>
        row.id === instalmentId
          ? {
              ...row,
              paidAt: paidAtIso,
              provider: 'stripe' as const,
              method: 'Stripe Checkout',
              paymentIntentId,
              /* The link has done its job and must not be reused. */
              payUrl: null,
              payUrlExpiresAt: null,
            }
          : row,
      ),
    },
  });

  if (!updated) {
    /* 500 so Stripe retries: the money is real and the record is missing. */
    console.error(`[stripe] could not save payment for ${reference}/${instalmentId}.`);
    return { status: 500, message: 'Could not record the payment.' };
  }

  await tellTheStudio(updated, instalmentId);
  return { status: 200, message: 'Recorded.' };
}

/** A notification failure never fails the webhook: the money is already saved. */
async function tellTheStudio(order: Order, instalmentId: string): Promise<void> {
  const payment = paymentOf(order);
  const instalment = payment?.schedule.find((row) => row.id === instalmentId);
  if (!instalment) return;

  try {
    await notifyOwner(
      `Payment received — ${order.reference}`,
      [
        `${instalment.label}: ${order.currency}${instalment.amount.toLocaleString('en-US')}`,
        `${order.serviceName}${order.packageName ? ` — ${order.packageName}` : ''}`,
        `From: ${order.name} <${order.email}>`,
        `Paid through Stripe Checkout.`,
      ].join('\n'),
      {
        kind: 'payment',
        reference: order.reference,
        instalment: instalment.id,
        amount: instalment.amount,
        currency: order.currency,
      },
    );
  } catch (error) {
    console.warn(`[stripe] payment recorded for ${order.reference} but the alert failed:`, error);
  }
}

/** Clears a link Stripe has expired, so the portal never offers a dead one. */
async function clearExpiredLink(reference: string, instalmentId: string): Promise<void> {
  const store = getStore();
  const order = await store.get(reference);
  const payment = order ? paymentOf(order) : null;
  if (!order || !payment) return;

  const instalment = payment.schedule.find((row) => row.id === instalmentId);
  if (!instalment || instalment.paidAt || !instalment.payUrl) return;

  await store.update(reference, {
    payment: {
      ...payment,
      schedule: payment.schedule.map((row) =>
        row.id === instalmentId ? { ...row, payUrl: null, payUrlExpiresAt: null } : row,
      ),
    },
  });
}

function idsFrom(session: Stripe.Checkout.Session): { reference: string; instalmentId: string } | null {
  const reference = session.metadata?.reference ?? session.client_reference_id ?? null;
  const instalmentId = session.metadata?.instalmentId ?? null;
  if (!reference || !instalmentId) return null;
  return { reference, instalmentId };
}

function intentId(session: Stripe.Checkout.Session): string | null {
  const intent = session.payment_intent;
  if (!intent) return null;
  return typeof intent === 'string' ? intent : intent.id;
}

export async function POST(request: Request) {
  if (!stripeConfigured() || !webhookConfigured()) {
    /* Nothing is listening, and pretending otherwise would hide a real problem. */
    return NextResponse.json(
      { ok: false, message: 'Stripe is not configured on this server.' },
      { status: 503 },
    );
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ ok: false, message: 'Missing signature.' }, { status: 400 });
  }

  /* The raw body, byte for byte: a parsed-and-restringified body will not verify. */
  const raw = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      raw,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET as string,
    );
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error';
    console.warn('[stripe] rejected an event with a bad signature:', reason);
    return NextResponse.json({ ok: false, message: 'Signature verification failed.' }, { status: 400 });
  }

  const paidAt = new Date(event.created * 1000).toISOString();

  switch (event.type) {
    /* Card and wallet payments: done by the time this arrives. */
    case 'checkout.session.completed': {
      const session = event.data.object;
      const ids = idsFrom(session);
      if (!ids) {
        console.error(`[stripe] ${event.type} carried no order metadata (${session.id}).`);
        return NextResponse.json({ ok: true, message: 'No order metadata; ignored.' });
      }
      /*
       * Some methods complete later. Only 'paid' means the money is there;
       * anything else waits for the async event below rather than being
       * recorded on optimism.
       */
      if (session.payment_status !== 'paid') {
        return NextResponse.json({ ok: true, message: 'Not paid yet; waiting.' });
      }
      const result = await markPaid(ids.reference, ids.instalmentId, intentId(session), paidAt);
      return NextResponse.json({ ok: result.status === 200, message: result.message }, { status: result.status });
    }

    /* Delayed methods (bank debits, some local methods) landing later. */
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object;
      const ids = idsFrom(session);
      if (!ids) return NextResponse.json({ ok: true, message: 'No order metadata; ignored.' });
      const result = await markPaid(ids.reference, ids.instalmentId, intentId(session), paidAt);
      return NextResponse.json({ ok: result.status === 200, message: result.message }, { status: result.status });
    }

    case 'checkout.session.async_payment_failed': {
      const session = event.data.object;
      const ids = idsFrom(session);
      if (ids) {
        console.warn(`[stripe] delayed payment failed for ${ids.reference}/${ids.instalmentId}.`);
      }
      return NextResponse.json({ ok: true, message: 'Noted; nothing recorded.' });
    }

    case 'checkout.session.expired': {
      const session = event.data.object;
      const ids = idsFrom(session);
      if (ids) await clearExpiredLink(ids.reference, ids.instalmentId);
      return NextResponse.json({ ok: true, message: 'Expired link cleared.' });
    }

    default:
      /* Everything else is acknowledged and ignored, so Stripe stops retrying. */
      return NextResponse.json({ ok: true, message: `Ignored ${event.type}.` });
  }
}
