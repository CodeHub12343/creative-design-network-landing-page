import { Suspense } from 'react';
import type { Metadata } from 'next';

import { Screen } from '@/components/layout/Screen';
import { PayResult } from '@/components/payments/PayResult';

export const metadata: Metadata = {
  title: 'Payment cancelled',
  robots: { index: false, follow: false },
};

export default function PayCancelledPage() {
  return (
    <Screen bare>
      <Suspense fallback={null}>
        <PayResult outcome="cancelled" />
      </Suspense>
    </Screen>
  );
}
