import Stripe from 'stripe';

/**
 * The Stripe client — server only, and deliberately never created at import
 * time, so a missing key is an honest error on the one request that needed it
 * rather than a crash that takes the whole site down.
 *
 * Liveness is derived from the keys that actually exist, not from a flag
 * somebody can set by hand. There is no way for the site to claim it takes
 * card payments while the server cannot talk to Stripe.
 *
 *   STRIPE_SECRET_KEY       sk_test_… or sk_live_…
 *   STRIPE_WEBHOOK_SECRET   whsec_… — without it nothing is ever marked paid,
 *                           because a payment is only real once Stripe has
 *                           told the server so in a signed event.
 */

let client: Stripe | null = null;

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function webhookConfigured(): boolean {
  return Boolean(process.env.STRIPE_WEBHOOK_SECRET);
}

/**
 * True only when a payment can be taken AND confirmed.
 *
 * A secret key on its own is not enough: without the webhook secret, money
 * could leave a customer's account with nothing to record it, which is worse
 * than not offering card payment at all.
 */
export function stripeLive(): boolean {
  return stripeConfigured() && webhookConfigured();
}

/** 'test' or 'live', read from the key itself. Shown in the portal. */
export function stripeMode(): 'test' | 'live' | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return key.startsWith('sk_live_') ? 'live' : 'test';
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
  if (!client) {
    client = new Stripe(key, {
      // Fail the request rather than hold it open behind a slow network.
      timeout: 12_000,
      maxNetworkRetries: 2,
      appInfo: { name: 'creative-design-networks' },
    });
  }
  return client;
}

/** What the studio is missing, in the words of the variable to set. */
export function stripeGaps(): string[] {
  const gaps: string[] = [];
  if (!stripeConfigured()) gaps.push('STRIPE_SECRET_KEY');
  if (!webhookConfigured()) gaps.push('STRIPE_WEBHOOK_SECRET');
  return gaps;
}
