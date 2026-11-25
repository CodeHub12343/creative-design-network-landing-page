import type { Metadata } from 'next';

import { Screen } from '@/components/layout/Screen';
import { OrderConfirmation } from '@/components/order/OrderConfirmation';

export const metadata: Metadata = {
  title: 'Order received',
  robots: { index: false, follow: false },
};

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; pending?: string }>;
}) {
  const { ref, pending } = await searchParams;

  return (
    <Screen bare>
      <OrderConfirmation reference={ref ?? null} notificationPending={pending === '1'} />
    </Screen>
  );
}
