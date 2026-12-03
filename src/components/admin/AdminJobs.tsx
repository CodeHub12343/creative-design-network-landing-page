'use client';

import { useMemo } from 'react';

import { ACTIVE_STATUSES, jobOf, type Order } from '@/lib/order-types';

import { useAdmin } from './AdminShell';
import { JobBlock, OrderHeader, PaymentBlock, PortalFootnote, StatusPicker } from './OrderParts';
import { Brief, Divider, Empty, GroupLabel, Panel } from './ui';

/**
 * Jobs in flight: confirmed and in-progress work, soonest target date first so
 * the board reads in the order the week actually runs. A job with no date set
 * sorts after the dated ones rather than disappearing to the bottom silently.
 */

function dueValue(order: Order): number {
  const due = jobOf(order).dueAt;
  return due ? new Date(due).getTime() : Number.MAX_SAFE_INTEGER;
}

export function AdminJobs() {
  const { orders } = useAdmin();

  const jobs = useMemo(
    () =>
      orders
        .filter((order) => ACTIVE_STATUSES.includes(order.status))
        .sort((a, b) => dueValue(a) - dueValue(b) || b.submittedAt.localeCompare(a.submittedAt)),
    [orders],
  );

  return (
    <>
      {jobs.length === 0 ? (
        <Empty>
          <p data-t>No jobs running</p>
          <p data-b>
            An order lands here once its status is Confirmed. Each job keeps its own delivery stages,
            owner, target date, staging link and notes.
          </p>
        </Empty>
      ) : (
        jobs.map((order) => (
          <Panel key={order.reference}>
            <OrderHeader order={order} />

            <JobBlock order={order} />

            <Divider />
            <PaymentBlock order={order} />

            <Divider />
            <GroupLabel>BRIEF</GroupLabel>
            <Brief>{order.brief}</Brief>

            <Divider />
            <StatusPicker order={order} />
          </Panel>
        ))
      )}

      <PortalFootnote />
    </>
  );
}
