'use client';

import { useEffect, useState } from 'react';

/**
 * Whether the site can actually take a card right now.
 *
 * Asked of the server rather than read from a build-time flag, because the
 * answer depends on keys the browser cannot see. `null` means "not known yet"
 * and the caller is expected to say nothing about payment until it resolves —
 * better a beat of silence than a promise the server cannot keep.
 */
export function usePaymentStatus(): { live: boolean | null } {
  const [live, setLive] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/payments/status')
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (cancelled) return;
        setLive(result && typeof result.live === 'boolean' ? result.live : false);
      })
      .catch(() => {
        /* Unreachable means unknown, and unknown is treated as not live. */
        if (!cancelled) setLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { live };
}
