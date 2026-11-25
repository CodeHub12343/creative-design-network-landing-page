import type { Metadata } from 'next';

import { AdminOrders } from '@/components/admin/AdminOrders';
import { Screen } from '@/components/layout/Screen';

export const metadata: Metadata = {
  title: 'Orders',
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminOrdersPage() {
  return (
    <Screen footer={false}>
      <AdminOrders />
    </Screen>
  );
}
