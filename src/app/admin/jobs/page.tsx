import type { Metadata } from 'next';

import { AdminJobs } from '@/components/admin/AdminJobs';
import { AdminShell } from '@/components/admin/AdminShell';
import { Screen } from '@/components/layout/Screen';

export const metadata: Metadata = { title: 'Jobs in flight' };

export default function AdminJobsPage() {
  return (
    <Screen header={false} footer={false}>
      <AdminShell
        title="Jobs"
        intro="Confirmed and in-progress work, soonest target date first. Tick stages as they are genuinely done."
      >
        <AdminJobs />
      </AdminShell>
    </Screen>
  );
}
