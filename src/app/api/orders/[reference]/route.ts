import { NextResponse } from 'next/server';

import { adminConfigured, isAdmin } from '@/lib/admin';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/orders';
import { getStore } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function guard(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Admin access is not configured. Set ADMIN_TOKEN (16+ characters).' },
      { status: 503 },
    );
  }
  if (!isAdmin(request)) {
    return NextResponse.json({ ok: false, message: 'Not authorised.' }, { status: 401 });
  }
  return null;
}

/** GET /api/orders/:reference — one order, for the owner. */
export async function GET(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const denied = guard(request);
  if (denied) return denied;

  const { reference } = await params;
  const order = await getStore().get(reference);

  if (!order) {
    return NextResponse.json({ ok: false, message: 'No order with that reference.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, order });
}

/** PATCH /api/orders/:reference — move an order through its statuses. */
export async function PATCH(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const denied = guard(request);
  if (denied) return denied;

  const { reference } = await params;

  let body: { status?: string };
  try {
    body = (await request.json()) as { status?: string };
  } catch {
    return NextResponse.json({ ok: false, message: 'Malformed request body.' }, { status: 400 });
  }

  const status = String(body.status ?? '') as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) {
    return NextResponse.json(
      { ok: false, message: `Status must be one of: ${ORDER_STATUSES.join(', ')}.` },
      { status: 422 },
    );
  }

  const updated = await getStore().setStatus(reference, status);
  if (!updated) {
    return NextResponse.json({ ok: false, message: 'No order with that reference.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, order: updated });
}
