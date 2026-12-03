import { NextResponse } from 'next/server';

import { STRIPE_CURRENCY } from '@/config/payments';
import { site } from '@/config/site';
import { adminConfigured, isAdmin } from '@/lib/admin';
import { paymentOf } from '@/lib/order-types';
import { getStore } from '@/lib/store';
import { getStripe, stripeGaps, stripeLive } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/orders/:reference/pay — create a Stripe Checkout link for one
 * instalment, for the studio to send to the customer.
 *
 * Why the studio creates it rather than the customer: a public endpoint keyed
 * on an order reference would let anyone who guessed a reference read back
 * what a client is paying. The studio holds the token, creates the link and
 * sends it; the hosted Stripe URL is itself unguessable and expires.
 *
 * The amount comes from the stored schedule and nothing else. The request body
 * says WHICH instalment, never how much — there is no path by which a number
 * from a browser becomes a charge.
 */

/** Stripe counts in the smallest unit; the config counts in whole ones. */
function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

function baseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  try {
    return new URL(request.url).origin;
  } catch {
    return site.url;
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Admin access is not configured. Set ADMIN_TOKEN (16+ characters).' },
      { status: 503 },
    );
  }
  if (!isAdmin(request)) {
    return NextResponse.json({ ok: false, message: 'Not authorised.' }, { status: 401 });
  }

  if (!stripeLive()) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Stripe is not connected, so no payment link can be created. ' +
          `Missing: ${stripeGaps().join(', ')}.`,
      },
      { status: 503 },
    );
  }

  const { reference } = await params;

  let body: { instalmentId?: string };
  try {
    body = (await request.json()) as { instalmentId?: string };
  } catch {
    return NextResponse.json({ ok: false, message: 'Malformed request body.' }, { status: 400 });
  }

  const store = getStore();
  const order = await store.get(reference);
  if (!order) {
    return NextResponse.json({ ok: false, message: 'No order with that reference.' }, { status: 404 });
  }

  const payment = paymentOf(order);
  if (!payment) {
    return NextResponse.json(
      { ok: false, message: 'This order has no payment schedule yet. Set the agreed price first.' },
      { status: 409 },
    );
  }

  const instalment = payment.schedule.find((row) => row.id === body.instalmentId);
  if (!instalment) {
    return NextResponse.json(
      { ok: false, message: 'No instalment on this order with that id.' },
      { status: 422 },
    );
  }
  if (instalment.paidAt) {
    return NextResponse.json(
      { ok: false, message: 'That instalment is already recorded as received.' },
      { status: 409 },
    );
  }
  if (instalment.amount <= 0) {
    return NextResponse.json(
      { ok: false, message: 'That instalment is for nothing, so there is nothing to charge.' },
      { status: 422 },
    );
  }

  const base = baseUrl(request);

  let session;
  try {
    session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      client_reference_id: order.reference,
      customer_email: order.email,
      /*
       * Which payment methods appear — cards, wallets, and Afterpay or Klarna
       * where the account and the customer qualify — is decided by the Stripe
       * Dashboard and by Stripe at the checkout. It is not listed here, so
       * enabling one later needs no code change.
       */
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: STRIPE_CURRENCY,
            unit_amount: toMinorUnits(instalment.amount),
            product_data: {
              name: `${order.serviceName} — ${instalment.label}`,
              description: `Order ${order.reference} · ${payment.planName} · ${instalment.due}`,
            },
          },
        },
      ],
      /* Both copies: the session carries it, and so does the payment itself. */
      metadata: { reference: order.reference, instalmentId: instalment.id },
      payment_intent_data: {
        metadata: { reference: order.reference, instalmentId: instalment.id },
        description: `${order.reference} — ${instalment.label}`,
      },
      success_url: `${base}/pay/complete?ref=${encodeURIComponent(order.reference)}`,
      cancel_url: `${base}/pay/cancelled?ref=${encodeURIComponent(order.reference)}`,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error';
    console.error(`[pay] ${order.reference}/${instalment.id} checkout session failed:`, reason);
    return NextResponse.json(
      { ok: false, message: `Stripe refused to create the checkout: ${reason}` },
      { status: 502 },
    );
  }

  if (!session.url) {
    return NextResponse.json(
      { ok: false, message: 'Stripe created the checkout but returned no URL. Nothing was saved.' },
      { status: 502 },
    );
  }

  /*
   * The link is recorded on the instalment, NOT a payment: nothing here marks
   * anything as received. Only the signed webhook can do that.
   */
  const updated = await store.update(order.reference, {
    payment: {
      ...payment,
      schedule: payment.schedule.map((row) =>
        row.id === instalment.id
          ? {
              ...row,
              checkoutSessionId: session.id,
              payUrl: session.url,
              payUrlExpiresAt: session.expires_at
                ? new Date(session.expires_at * 1000).toISOString()
                : null,
            }
          : row,
      ),
    },
  });

  if (!updated) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'The checkout was created but could not be saved against the order. ' +
          'Do not send the link — create it again once storage is working.',
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, order: updated, url: session.url });
}
