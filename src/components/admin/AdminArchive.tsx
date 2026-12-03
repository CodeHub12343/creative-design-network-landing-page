'use client';

import { useMemo, useState } from 'react';

import { CLOSED_STATUSES, jobOf, paymentOf, type Order } from '@/lib/order-types';
import { isSettled, outstandingTotal, paidTotal } from '@/lib/payments';
import { Pill } from '@/styles/primitives';

import { useAdmin } from './AdminShell';
import { JobBlock, OrderFacts, OrderHeader, PaymentBlock, PortalFootnote, StatusPicker } from './OrderParts';
import {
  Divider,
  Empty,
  GroupLabel,
  Meta,
  Notice,
  Panel,
  Row,
  STATUS_LABEL,
} from './ui';

/**
 * Completed work: delivered and cancelled jobs, kept for review.
 *
 * Read-only by default — a finished job is a record, and the tracking is shown
 * as it was left rather than as something to keep editing. "Reopen for edits"
 * turns the controls back on for one job when something genuinely has to be
 * corrected, which is deliberately a decision and not the default.
 */

function settlement(order: Order): string {
  const payment = paymentOf(order);
  if (!payment) return 'No schedule recorded';
  if (isSettled(payment.schedule)) return 'Settled in full';
  const outstanding = outstandingTotal(payment.schedule);
  return `${order.currency}${outstanding.toLocaleString('en-US')} outstanding`;
}

export function AdminArchive() {
  const { orders } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'delivered' | 'cancelled'>('all');
  const [open, setOpen] = useState<string | null>(null);

  const closed = useMemo(
    () =>
      orders
        .filter((order) => CLOSED_STATUSES.includes(order.status))
        .filter((order) => (filter === 'all' ? true : order.status === filter))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [orders, filter],
  );

  const unsettled = closed.filter(
    (order) => order.status === 'delivered' && !isSettled(paymentOf(order)?.schedule ?? []),
  );

  return (
    <>
      <GroupLabel>FILTER</GroupLabel>
      <Row>
        {(['all', 'delivered', 'cancelled'] as const).map((id) => (
          <Pill
            key={id}
            type="button"
            $on={filter === id}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {id === 'all' ? 'All' : STATUS_LABEL[id]}
          </Pill>
        ))}
      </Row>

      {unsettled.length > 0 && (
        <Notice $tone="warn">
          {unsettled.length} delivered {unsettled.length === 1 ? 'job has' : 'jobs have'} money still
          outstanding: {unsettled.map((order) => order.reference).join(', ')}.
        </Notice>
      )}

      {closed.length === 0 ? (
        <Empty>
          <p data-t>Nothing completed yet</p>
          <p data-b>
            Delivered and cancelled jobs are kept here with their stages, notes, delivery link and what
            was actually received.
          </p>
        </Empty>
      ) : (
        closed.map((order) => {
          const payment = paymentOf(order);
          const job = jobOf(order);
          const editable = open === order.reference;

          return (
            <Panel key={order.reference}>
              <OrderHeader order={order} />

              <Meta>
                <div>
                  <dt>RECEIVED</dt>
                  <dd>
                    {payment
                      ? `${order.currency}${paidTotal(payment.schedule).toLocaleString('en-US')}`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt>SETTLEMENT</dt>
                  <dd>{settlement(order)}</dd>
                </div>
                <div>
                  <dt>STAGES DONE</dt>
                  <dd>
                    {job.milestones.filter((milestone) => milestone.doneAt).length} of{' '}
                    {job.milestones.length}
                  </dd>
                </div>
                <div>
                  <dt>DELIVERED AT</dt>
                  <dd>
                    {job.deliveryUrl ? (
                      <a href={job.deliveryUrl} target="_blank" rel="noreferrer noopener">
                        {job.deliveryUrl}
                      </a>
                    ) : (
                      'No link recorded'
                    )}
                  </dd>
                </div>
              </Meta>

              <OrderFacts order={order} />

              <Divider />
              <JobBlock order={order} readOnly={!editable} />

              <Divider />
              <PaymentBlock order={order} readOnly={!editable} />

              <Divider />
              <Row>
                <Pill
                  type="button"
                  $on={editable}
                  aria-pressed={editable}
                  onClick={() => setOpen(editable ? null : order.reference)}
                >
                  {editable ? 'Done editing' : 'Reopen for edits'}
                </Pill>
              </Row>

              {editable && <StatusPicker order={order} />}
            </Panel>
          );
        })
      )}

      <PortalFootnote />
    </>
  );
}
