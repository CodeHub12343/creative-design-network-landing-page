import { timingSafeEqual } from 'node:crypto';

/**
 * Admin authentication for the order review endpoints.
 *
 * A single shared token in ADMIN_TOKEN — enough for one owner working their
 * own orders, and the seam to replace with real auth if the team grows.
 * Without the variable set, every admin route is closed.
 */

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_TOKEN && process.env.ADMIN_TOKEN.length >= 16);
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Reads the bearer token or x-admin-token header and checks it. */
export function isAdmin(request: Request): boolean {
  if (!adminConfigured()) return false;

  const header =
    request.headers.get('x-admin-token') ??
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ??
    '';

  if (!header) return false;
  return safeEqual(header, process.env.ADMIN_TOKEN as string);
}
