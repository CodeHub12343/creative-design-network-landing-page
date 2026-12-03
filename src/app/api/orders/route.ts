import { NextResponse } from 'next/server';

import { site } from '@/config/site';
import { isAdmin, adminConfigured } from '@/lib/admin';
import { submitOrder, validateOrder, type OrderInput } from '@/lib/orders';
import { clientKey, rateLimit } from '@/lib/rateLimit';
import { getStore } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/orders — submit an order.
 *
 * 422 with per-field errors · 429 when rate limited · 503 when the order
 * cannot be stored · 201 once it is saved. A repeat of the same
 * idempotency key returns 200 with the original reference.
 */
export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, 'orders'), 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: 'Too many submissions. Please wait a moment and try again.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  let payload: Partial<OrderInput>;
  try {
    payload = (await request.json()) as Partial<OrderInput>;
  } catch {
    return NextResponse.json({ ok: false, message: 'Malformed request body.' }, { status: 400 });
  }

  const input: OrderInput = {
    name: String(payload.name ?? '').trim().slice(0, 200),
    email: String(payload.email ?? '').trim().slice(0, 320),
    serviceSlug: String(payload.serviceSlug ?? ''),
    packageId: payload.packageId ? String(payload.packageId) : null,
    extraIds: Array.isArray(payload.extraIds) ? payload.extraIds.map(String).slice(0, 20) : [],
    timeline: String(payload.timeline ?? '').slice(0, 100),
    brief: String(payload.brief ?? '').trim().slice(0, 5000),
    consent: Boolean(payload.consent),
    paymentPlanId: payload.paymentPlanId ? String(payload.paymentPlanId).slice(0, 40) : null,
    idempotencyKey: payload.idempotencyKey ? String(payload.idempotencyKey).slice(0, 100) : undefined,
  };

  const errors = validateOrder(input);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, errors, message: 'Some details need fixing before we can take the order.' },
      { status: 422 },
    );
  }

  const result = await submitOrder(input, site.currency);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message, missing: result.missing },
      { status: 503 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      reference: result.order?.reference,
      status: result.order?.status,
      amount: result.order?.amount,
      duplicate: result.duplicate ?? false,
      notificationPending: result.notificationPending ?? false,
      message: result.message,
    },
    { status: result.duplicate ? 200 : 201 },
  );
}

/** GET /api/orders — the owner's list. Requires ADMIN_TOKEN. */
export async function GET(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Admin access is not configured. Set ADMIN_TOKEN (16+ characters).' },
      { status: 503 },
    );
  }

  if (!isAdmin(request)) {
    return NextResponse.json({ ok: false, message: 'Not authorised.' }, { status: 401 });
  }

  const orders = await getStore().list();
  return NextResponse.json({ ok: true, count: orders.length, orders });
}
