import { Suspense } from 'react';
import type { Metadata } from 'next';

import { Screen } from '@/components/layout/Screen';
import { OrderFlow } from '@/components/order/OrderFlow';

export const metadata: Metadata = {
  title: 'Order a service',
  description:
    'Pick a service and package, add extras, send us the brief. Scope and price are confirmed in writing before work starts.',
};

export default function OrderPage() {
  return (
    <Screen bare>
      <Suspense fallback={null}>
        <OrderFlow />
      </Suspense>
    </Screen>
  );
}
