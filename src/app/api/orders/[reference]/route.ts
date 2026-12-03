import { NextResponse } from 'next/server';

import { adminConfigured, isAdmin } from '@/lib/admin';
import { applyAdminPatch, type AdminPatchBody } from '@/lib/order-admin';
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

/**
 * PATCH /api/orders/:reference — the studio's one privileged write: status,
 * agreed amount, payment plan and recorded instalments, delivery tracking and
 * notes. Every rule lives in `applyAdminPatch`; a refusal says why.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const denied = guard(request);
  if (denied) return denied;

  const { reference } = await params;

  let body: AdminPatchBody;
  try {
    body = (await request.json()) as AdminPatchBody;
  } catch {
    return NextResponse.json({ ok: false, message: 'Malformed request body.' }, { status: 400 });
  }

  const store = getStore();
  const order = await store.get(reference);
  if (!order) {
    return NextResponse.json({ ok: false, message: 'No order with that reference.' }, { status: 404 });
  }

  const outcome = applyAdminPatch(order, body);
  if (!outcome.ok) {
    return NextResponse.json({ ok: false, message: outcome.message }, { status: outcome.status });
  }

  const updated = await store.update(reference, outcome.patch);
  if (!updated) {
    return NextResponse.json(
      { ok: false, message: 'The order could not be saved, so nothing was changed.' },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, order: updated });
}
