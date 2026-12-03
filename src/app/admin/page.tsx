import type { Metadata } from 'next';

import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminShell } from '@/components/admin/AdminShell';
import { Screen } from '@/components/layout/Screen';

export const metadata: Metadata = { title: 'Studio portal' };

export default function AdminHomePage() {
  return (
    <Screen header={false} footer={false}>
      <AdminShell
        title="Overview"
        intro="What has come in, what is in flight, and what is recorded against it."
      >
        <AdminDashboard />
      </AdminShell>
    </Screen>
  );
}
