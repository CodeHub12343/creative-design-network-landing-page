import { NextResponse } from 'next/server';

import { submitEnquiry, validateEnquiry, type EnquiryInput } from '@/lib/enquiries';
import { clientKey, rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Quote enquiries. Same contract as orders: validate, then report honestly. */
export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, 'enquiries'), 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: 'Too many messages. Please wait a moment and try again.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  let payload: Partial<EnquiryInput>;

  try {
    payload = (await request.json()) as Partial<EnquiryInput>;
  } catch {
    return NextResponse.json({ ok: false, message: 'Malformed request body.' }, { status: 400 });
  }

  const input: EnquiryInput = {
    name: String(payload.name ?? '').trim(),
    email: String(payload.email ?? '').trim(),
    interest: String(payload.interest ?? 'advise'),
    budget: String(payload.budget ?? ''),
    timeline: String(payload.timeline ?? ''),
    description: String(payload.description ?? '').trim(),
  };

  const errors = validateEnquiry(input);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, errors, message: 'Some details need fixing before we can send this.' },
      { status: 422 },
    );
  }

  const result = await submitEnquiry(input);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message, missing: result.missing },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, message: result.message }, { status: 201 });
}
