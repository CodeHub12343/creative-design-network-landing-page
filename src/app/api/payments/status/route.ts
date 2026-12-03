import { NextResponse } from 'next/server';

import { isAdmin } from '@/lib/admin';
import { stripeGaps, stripeLive, stripeMode } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/payments/status — can this site take a card right now?
 *
 * Public, and deliberately thin: a boolean, so the order flow can tell a
 * customer the truth instead of trusting a build-time flag. No key, no
 * account detail and no mode is exposed to the public; the studio sees the
 * mode and what is missing when it asks with the admin token.
 */
export async function GET(request: Request) {
  const live = stripeLive();

  if (!isAdmin(request)) {
    return NextResponse.json({ ok: true, live });
  }

  return NextResponse.json({
    ok: true,
    live,
    mode: stripeMode(),
    missing: stripeGaps(),
  });
}
