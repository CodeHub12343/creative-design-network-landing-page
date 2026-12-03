import type { Metadata } from 'next';

import { AdminArchive } from '@/components/admin/AdminArchive';
import { AdminShell } from '@/components/admin/AdminShell';
import { Screen } from '@/components/layout/Screen';

export const metadata: Metadata = { title: 'Completed work' };

export default function AdminArchivePage() {
  return (
    <Screen header={false} footer={false}>
      <AdminShell
        title="Completed"
        intro="Delivered and cancelled jobs, kept as a record with what was delivered and what was received."
      >
        <AdminArchive />
      </AdminShell>
    </Screen>
  );
}
