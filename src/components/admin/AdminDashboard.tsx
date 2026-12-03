'use client';

import { useMemo } from 'react';
import Link from 'next/link';

import { site } from '@/config/site';
import { attentionAfterHours } from '@/config/workflow';
import { ACTIVE_STATUSES, jobOf, paymentOf, type Order } from '@/lib/order-types';
import { outstandingTotal, paidTotal } from '@/lib/payments';
import { Hint } from '@/styles/primitives';

import { useAdmin } from './AdminShell';
import { PortalFootnote } from './OrderParts';
import {
  Divider,
  Empty,
  GroupLabel,
  Notice,
  Panel,
  Reference,
  StatGrid,
  StatTile,
  StatusTag,
  SubLine,
  STATUS_LABEL,
} from './ui';

/**
 * The overview: what needs a reply, what is in flight, and what money is
 * recorded against it.
 *
 * Every figure is counted from the stored orders in the browser — there is no
 * second source of truth to drift out of step, and nothing is estimated or
 * projected.
 */

function hoursSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 3_600_000;
}

interface Flag {
  reference: string;
  reason: string;
  href: string;
}

export function AdminDashboard() {
  const { orders } = useAdmin();

  const stats = useMemo(() => {
    const incoming = orders.filter((order) => order.status === 'received');
    const quoting = orders.filter((order) => order.status === 'quoting');
    const active = orders.filter((order) => ACTIVE_STATUSES.includes(order.status));
    const delivered = orders.filter((order) => order.status === 'delivered');

    let received = 0;
    let outstanding = 0;
    orders.forEach((order) => {
      if (order.status === 'cancelled') return;
      const payment = paymentOf(order);
      if (!payment) return;
      received += paidTotal(payment.schedule);
      outstanding += outstandingTotal(payment.schedule);
    });

    return { incoming, quoting, active, delivered, received, outstanding };
  }, [orders]);

  const flags = useMemo<Flag[]>(() => {
    const list: Flag[] = [];

    orders.forEach((order: Order) => {
      const payment = paymentOf(order);
      const job = jobOf(order);

      if (order.status === 'received' && hoursSince(order.updatedAt) > attentionAfterHours) {
        list.push({
          reference: order.reference,
          reason: `Untouched for over ${attentionAfterHours} hours since it came in.`,
          href: '/admin/orders',
        });
      }

      if (order.status === 'quoting' && hoursSince(order.updatedAt) > attentionAfterHours) {
        list.push({
          reference: order.reference,
          reason: 'Still waiting on a quote.',
          href: '/admin/orders',
        });
      }

      if (job.dueAt && new Date(job.dueAt) < new Date() && ACTIVE_STATUSES.includes(order.status)) {
        list.push({
          reference: order.reference,
          reason: `Target date ${new Date(job.dueAt).toLocaleDateString()} has passed.`,
          href: '/admin/jobs',
        });
      }

      if (order.status === 'in_progress' && payment && paidTotal(payment.schedule) === 0) {
        list.push({
          reference: order.reference,
          reason: 'Work is in progress with no instalment recorded as received.',
          href: '/admin/jobs',
        });
      }

      if (order.status === 'delivered' && payment && outstandingTotal(payment.schedule) > 0) {
        list.push({
          reference: order.reference,
          reason: `Delivered with ${order.currency}${outstandingTotal(payment.schedule).toLocaleString(
            'en-US',
          )} still outstanding.`,
          href: '/admin/archive',
        });
      }
    });

    return list;
  }, [orders]);

  const currency = site.currency;

  return (
    <>
      <StatGrid>
        <StatTile>
          <p data-k>NEW ORDERS</p>
          <p data-v>{stats.incoming.length}</p>
          <p data-n>Received, not yet answered</p>
        </StatTile>
        <StatTile>
          <p data-k>AWAITING QUOTE</p>
          <p data-v>{stats.quoting.length}</p>
          <p data-n>Scoped work with no price set</p>
        </StatTile>
        <StatTile>
          <p data-k>ACTIVE JOBS</p>
          <p data-v>{stats.active.length}</p>
          <p data-n>Confirmed or in progress</p>
        </StatTile>
        <StatTile>
          <p data-k>RECORDED IN</p>
          <p data-v>
            {currency}
            {stats.received.toLocaleString('en-US')}
          </p>
          <p data-n>Instalments marked received</p>
        </StatTile>
        <StatTile>
          <p data-k>OUTSTANDING</p>
          <p data-v>
            {currency}
            {stats.outstanding.toLocaleString('en-US')}
          </p>
          <p data-n>Invoiced or still to invoice</p>
        </StatTile>
      </StatGrid>

      <Panel>
        <GroupLabel style={{ marginTop: 0 }}>NEEDS ATTENTION</GroupLabel>
        {flags.length === 0 ? (
          <Hint style={{ marginTop: 8 }}>
            Nothing is overdue, unanswered or unpaid. {orders.length === 0 ? 'There are no orders yet.' : ''}
          </Hint>
        ) : (
          <>
            {flags.map((flag) => (
              <div key={`${flag.reference}-${flag.reason}`} style={{ marginTop: 12 }}>
                <Link href={flag.href}>
                  <Reference style={{ fontSize: 15 }}>{flag.reference}</Reference>
                </Link>
                <SubLine>{flag.reason}</SubLine>
              </div>
            ))}
          </>
        )}
      </Panel>

      <Panel>
        <GroupLabel style={{ marginTop: 0 }}>LATEST</GroupLabel>
        {orders.length === 0 ? (
          <Empty>
            <p data-t>No orders yet</p>
            <p data-b>
              Submissions land here the moment they are stored. Until the site is live, submit a test
              order from the public order flow to see the whole path end to end.
            </p>
          </Empty>
        ) : (
          orders.slice(0, 6).map((order) => (
            <div key={order.reference}>
              <Divider />
              <div
                style={{
                  marginTop: 12,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <Reference style={{ fontSize: 15 }}>{order.reference}</Reference>
                  <SubLine>
                    {order.serviceName} · {order.name} ·{' '}
                    {new Date(order.submittedAt).toLocaleDateString()}
                  </SubLine>
                </div>
                <StatusTag $status={order.status}>
                  {STATUS_LABEL[order.status].toUpperCase()}
                </StatusTag>
              </div>
            </div>
          ))
        )}
      </Panel>

      {stats.delivered.length > 0 && (
        <Notice $tone="info">
          {stats.delivered.length} delivered {stats.delivered.length === 1 ? 'job' : 'jobs'} in the
          archive. Completed work with a delivery link and a settled schedule is what the public work
          page draws from once the team adds it to the projects config.
        </Notice>
      )}

      <PortalFootnote />
    </>
  );
}
