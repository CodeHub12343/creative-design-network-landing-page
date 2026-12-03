import type { Metadata } from 'next';

import { AdminOrders } from '@/components/admin/AdminOrders';
import { AdminShell } from '@/components/admin/AdminShell';
import { Screen } from '@/components/layout/Screen';

export const metadata: Metadata = { title: 'Incoming orders' };

export default function AdminOrdersPage() {
  return (
    <Screen header={false} footer={false}>
      <AdminShell
        title="Incoming"
        intro="Every order that has been stored. Set a price on quoted work, then move it to Confirmed to start the job."
      >
        <AdminOrders />
      </AdminShell>
    </Screen>
  );
}
