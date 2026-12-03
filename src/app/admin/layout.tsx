import type { Metadata } from 'next';

/**
 * Every portal page is noindex, nofollow, nocache. It is reachable only by
 * knowing the path and holding the token: nothing on the public site links here.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
