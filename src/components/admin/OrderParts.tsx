'use client';

import { useState } from 'react';

import { paymentPlans } from '@/config/payments';
import { jobStages } from '@/config/workflow';
import { jobOf, paymentOf, ORDER_STATUSES, type Order } from '@/lib/order-types';
import { outstandingTotal, paidTotal, plansFor } from '@/lib/payments';
import { Field, FieldLabel, Hint, Input, Select, Textarea } from '@/styles/primitives';

import { useAdmin } from './AdminShell';
import {
  Amount,
  Check,
  CheckList,
  Divider,
  GroupLabel,
  Meta,
  MiniButton,
  Notes,
  Notice,
  PanelHead,
  PayLink,
  Reference,
  Row,
  Schedule,
  STATUS_LABEL,
  StatusButton,
  StatusRow,
  StatusTag,
  SubLine,
  Track,
  TrackFill,
} from './ui';

/**
 * The parts an order is shown with, shared by all four views so a given fact
 * looks the same wherever it appears.
 *
 * Nothing here writes to the order directly: every change goes through the
 * portal's `patch`, which posts to the API, and the API decides whether the
 * change is allowed. A refused change shows its reason and the card stays as
 * it was.
 */

function fmt(currency: string, amount: number): string {
  return currency + amount.toLocaleString('en-US');
}

function when(iso: string): string {
  return new Date(iso).toLocaleString();
}

export function OrderHeader({ order }: { order: Order }) {
  return (
    <PanelHead>
      <div>
        <Reference>{order.reference}</Reference>
        <SubLine>
          {order.serviceName}
          {order.packageName ? ` · ${order.packageName}` : ''} · submitted {when(order.submittedAt)}
        </SubLine>
      </div>
      <div style={{ textAlign: 'right' }}>
        <Amount>{order.amount === null ? 'Quote' : fmt(order.currency, order.amount)}</Amount>
        <div style={{ marginTop: 6 }}>
          <StatusTag $status={order.status}>{STATUS_LABEL[order.status].toUpperCase()}</StatusTag>
        </div>
      </div>
    </PanelHead>
  );
}

export function OrderFacts({ order }: { order: Order }) {
  return (
    <Meta>
      <div>
        <dt>CUSTOMER</dt>
        <dd>
          {order.name}
          <br />
          <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Your order ${order.reference}`)}`}>
            {order.email}
          </a>
        </dd>
      </div>
      <div>
        <dt>EXTRAS</dt>
        <dd>{order.extraNames.length ? order.extraNames.join(', ') : 'None'}</dd>
      </div>
      <div>
        <dt>TIMELINE ASKED FOR</dt>
        <dd>{order.timeline || 'Not given'}</dd>
      </div>
      <div>
        <dt>LAST CHANGED</dt>
        <dd>{when(order.updatedAt)}</dd>
      </div>
    </Meta>
  );
}

export function StatusPicker({ order }: { order: Order }) {
  const { patch, busy } = useAdmin();

  return (
    <>
      <GroupLabel>STATUS</GroupLabel>
      <StatusRow role="group" aria-label={`Status for ${order.reference}`}>
        {ORDER_STATUSES.map((status) => (
          <StatusButton
            key={status}
            type="button"
            $status={status}
            $on={order.status === status}
            aria-pressed={order.status === status}
            disabled={busy}
            onClick={() => void patch(order.reference, { status })}
          >
            {STATUS_LABEL[status]}
          </StatusButton>
        ))}
      </StatusRow>
    </>
  );
}

/** Setting the agreed price on a quoted job, which has no package price. */
export function PriceSetter({ order }: { order: Order }) {
  const { patch, busy } = useAdmin();
  const [value, setValue] = useState(order.amount === null ? '' : String(order.amount));

  return (
    <>
      <GroupLabel>AGREED PRICE</GroupLabel>
      <Hint style={{ marginTop: 6 }}>
        Quoted work has no package price. Enter what was agreed in writing and the payment schedule is
        cut from it.
      </Hint>
      <Row>
        <Field style={{ maxWidth: 180 }}>
          <FieldLabel htmlFor={`amt-${order.reference}`}>AMOUNT ({order.currency})</FieldLabel>
          <Input
            id={`amt-${order.reference}`}
            inputMode="numeric"
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/[^\d]/g, ''))}
            placeholder="0"
          />
        </Field>
        <MiniButton
          type="button"
          disabled={busy || value === '' || Number(value) === order.amount}
          onClick={() => void patch(order.reference, { amount: Number(value) })}
        >
          Save price
        </MiniButton>
        {order.amount !== null && (
          <MiniButton
            type="button"
            $tone="warn"
            disabled={busy}
            onClick={() => {
              setValue('');
              void patch(order.reference, { amount: null });
            }}
          >
            Back to quote
          </MiniButton>
        )}
      </Row>
    </>
  );
}

/**
 * The payment schedule and what has been received.
 *
 * While no processor is connected, "received" is a record the studio keeps by
 * hand — the portal says exactly that rather than dressing it up as a gateway
 * confirmation.
 */
export function PaymentBlock({ order, readOnly = false }: { order: Order; readOnly?: boolean }) {
  const { patch, busy, stripe, payLink } = useAdmin();
  const payment = paymentOf(order);
  const [copied, setCopied] = useState<string | null>(null);

  async function makeLink(instalmentId: string) {
    const url = await payLink(order.reference, instalmentId);
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(instalmentId);
    } catch {
      /* Clipboard refused; the link is on the card either way. */
      setCopied(null);
    }
  }

  if (!payment) {
    return (
      <>
        <GroupLabel>PAYMENT</GroupLabel>
        <Hint style={{ marginTop: 6 }}>
          No schedule yet. {order.amount === null ? 'Set the agreed price first.' : 'Choose a plan below.'}
        </Hint>
        {order.amount !== null && !readOnly && <PlanPicker order={order} />}
      </>
    );
  }

  const paid = paidTotal(payment.schedule);
  const outstanding = outstandingTotal(payment.schedule);
  const nothingPaid = paid === 0;

  return (
    <>
      <GroupLabel>PAYMENT · {payment.planName.toUpperCase()}</GroupLabel>
      <SubLine>
        {fmt(order.currency, paid)} received of {fmt(order.currency, payment.payable)} ·{' '}
        {outstanding === 0 ? 'settled' : `${fmt(order.currency, outstanding)} outstanding`}
      </SubLine>
      <Track>
        <TrackFill $percent={payment.payable === 0 ? 0 : (paid / payment.payable) * 100} />
      </Track>

      <Schedule>
        {payment.schedule.map((row) => (
          <li key={row.id}>
            <span data-label>
              {row.label}
              <span data-due>
                {row.due}
                {row.paidAt
                  ? ` · ${row.provider === 'stripe' ? 'paid through Stripe' : 'recorded by hand'} ${when(row.paidAt)}${row.method && row.provider !== 'stripe' ? ` · ${row.method}` : ''}`
                  : ''}
              </span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span data-amount>{fmt(order.currency, row.amount)}</span>
              {!readOnly && !row.paidAt && stripe?.live && (
                <MiniButton type="button" disabled={busy} onClick={() => void makeLink(row.id)}>
                  {row.payUrl ? 'New link' : 'Payment link'}
                </MiniButton>
              )}
              {!readOnly && (
                <MiniButton
                  type="button"
                  $tone={row.paidAt ? 'warn' : 'default'}
                  disabled={busy}
                  onClick={() =>
                    void patch(order.reference, {
                      payment: { instalments: [{ id: row.id, paid: !row.paidAt, method: 'recorded by hand' }] },
                    })
                  }
                >
                  {row.paidAt ? 'Unmark' : 'Mark received'}
                </MiniButton>
              )}
            </span>
            {!row.paidAt && row.payUrl && (
              <PayLink>
                <a href={row.payUrl} target="_blank" rel="noreferrer noopener">
                  {row.payUrl}
                </a>
                <span data-meta>
                  {copied === row.id ? 'Copied. ' : ''}
                  Send this to {order.name}.
                  {row.payUrlExpiresAt ? ` Stripe expires it ${when(row.payUrlExpiresAt)}.` : ''}
                </span>
              </PayLink>
            )}
          </li>
        ))}
      </Schedule>

      {stripe?.live ? (
        <Notice $tone={stripe.mode === 'live' ? 'info' : 'warn'}>
          {stripe.mode === 'live'
            ? 'Card payments run through Stripe. Create a link for an instalment and send it to the customer — it is marked received only when Stripe confirms the money, never when the link is opened.'
            : 'Stripe is in TEST mode: links here take test cards only and no real money moves. Swap STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET for live keys when you are ready.'}
        </Notice>
      ) : (
        <Notice $tone="info">
          No payment processor is connected
          {stripe?.missing.length ? ` (missing ${stripe.missing.join(', ')})` : ''}. Each instalment is
          invoiced by the studio, and &ldquo;received&rdquo; above is a record kept here by hand —
          nothing on this page has confirmed a payment with a bank.
        </Notice>
      )}

      {!readOnly && nothingPaid && <PlanPicker order={order} current={payment.planId} />}
      {!readOnly && !nothingPaid && (
        <Hint style={{ marginTop: 10 }}>
          The plan and the price are locked while an instalment is marked as received. Unmark it to
          change them.
        </Hint>
      )}
    </>
  );
}

function PlanPicker({ order, current }: { order: Order; current?: string }) {
  const { patch, busy } = useAdmin();
  const eligible = plansFor(order.amount);

  if (eligible.length === 0) return null;

  return (
    <Row>
      <Field style={{ maxWidth: 260 }}>
        <FieldLabel htmlFor={`plan-${order.reference}`}>PAYMENT PLAN</FieldLabel>
        <Select
          id={`plan-${order.reference}`}
          value={current ?? ''}
          disabled={busy}
          onChange={(event) =>
            void patch(order.reference, { payment: { planId: event.target.value } })
          }
        >
          <option value="" disabled>
            Choose a plan
          </option>
          {paymentPlans.map((plan) => (
            <option
              key={plan.id}
              value={plan.id}
              disabled={!eligible.some((item) => item.id === plan.id)}
            >
              {plan.name}
              {eligible.some((item) => item.id === plan.id) ? '' : ' — not available at this price'}
            </option>
          ))}
        </Select>
      </Field>
    </Row>
  );
}

/** Delivery tracking: the stage checklist, the owner, the date and the notes. */
export function JobBlock({ order, readOnly = false }: { order: Order; readOnly?: boolean }) {
  const { patch, busy } = useAdmin();
  const job = jobOf(order);
  const [note, setNote] = useState('');
  const [owner, setOwner] = useState(job.owner ?? '');
  const [due, setDue] = useState(job.dueAt ? job.dueAt.slice(0, 10) : '');
  const [link, setLink] = useState(job.deliveryUrl ?? '');

  const done = job.milestones.filter((milestone) => milestone.doneAt).length;
  const percent = job.milestones.length === 0 ? 0 : (done / job.milestones.length) * 100;
  const overdue = Boolean(job.dueAt && new Date(job.dueAt) < new Date() && order.status !== 'delivered');

  return (
    <>
      <GroupLabel>
        DELIVERY · {done} OF {job.milestones.length} STAGES
      </GroupLabel>
      <Track>
        <TrackFill $percent={percent} $color="#8B5CF6" />
      </Track>

      <CheckList>
        {job.milestones.map((milestone) => {
          const stage = jobStages.find((item) => item.id === milestone.id);
          return (
            <Check
              key={milestone.id}
              type="button"
              $done={Boolean(milestone.doneAt)}
              aria-pressed={Boolean(milestone.doneAt)}
              title={stage?.meaning}
              disabled={busy || readOnly}
              onClick={() =>
                void patch(order.reference, {
                  job: { milestones: [{ id: milestone.id, done: !milestone.doneAt }] },
                })
              }
            >
              <span data-box aria-hidden="true" />
              {milestone.label}
            </Check>
          );
        })}
      </CheckList>

      {overdue && (
        <Notice $tone="warn">
          The target date ({new Date(job.dueAt as string).toLocaleDateString()}) has passed and the job
          is not delivered.
        </Notice>
      )}

      {!readOnly && (
        <Row>
          <Field style={{ maxWidth: 190 }}>
            <FieldLabel htmlFor={`own-${order.reference}`}>OWNER</FieldLabel>
            <Input
              id={`own-${order.reference}`}
              value={owner}
              placeholder="Who is on it"
              onChange={(event) => setOwner(event.target.value)}
            />
          </Field>
          <Field style={{ maxWidth: 170 }}>
            <FieldLabel htmlFor={`due-${order.reference}`}>TARGET DATE</FieldLabel>
            <Input
              id={`due-${order.reference}`}
              type="date"
              value={due}
              onChange={(event) => setDue(event.target.value)}
            />
          </Field>
          <Field style={{ maxWidth: 260 }}>
            <FieldLabel htmlFor={`url-${order.reference}`}>STAGING / DELIVERED URL</FieldLabel>
            <Input
              id={`url-${order.reference}`}
              value={link}
              placeholder="https://"
              onChange={(event) => setLink(event.target.value)}
            />
          </Field>
          <MiniButton
            type="button"
            disabled={busy}
            onClick={() =>
              void patch(order.reference, {
                job: {
                  owner: owner.trim() ? owner : null,
                  dueAt: due ? due : null,
                  deliveryUrl: link.trim() ? link.trim() : null,
                },
              })
            }
          >
            Save tracking
          </MiniButton>
        </Row>
      )}

      {job.deliveryUrl && (
        <SubLine style={{ marginTop: 10 }}>
          Link:{' '}
          <a href={job.deliveryUrl} target="_blank" rel="noreferrer noopener">
            {job.deliveryUrl}
          </a>
        </SubLine>
      )}

      <Divider />
      <GroupLabel>NOTES</GroupLabel>
      {job.notes.length === 0 ? (
        <Hint style={{ marginTop: 6 }}>No notes yet.</Hint>
      ) : (
        <Notes>
          {job.notes.map((entry) => (
            <li key={entry.at}>
              <time dateTime={entry.at}>{when(entry.at).toUpperCase()}</time>
              <p>{entry.body}</p>
            </li>
          ))}
        </Notes>
      )}

      {!readOnly && (
        <>
          <Field style={{ marginTop: 10 }}>
            <FieldLabel htmlFor={`note-${order.reference}`}>ADD A NOTE</FieldLabel>
            <Textarea
              id={`note-${order.reference}`}
              rows={2}
              value={note}
              placeholder="What happened, what is next"
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <Row>
            <MiniButton
              type="button"
              disabled={busy || note.trim().length === 0}
              onClick={async () => {
                const ok = await patch(order.reference, { note });
                if (ok) setNote('');
              }}
            >
              Save note
            </MiniButton>
          </Row>
        </>
      )}
    </>
  );
}

/** One line of honest context about what the portal can and cannot do. */
export function PortalFootnote() {
  const { stripe } = useAdmin();

  return (
    <Notice $tone="info">
      Orders, statuses, delivery stages and payment records are stored on the server and shared by
      everyone with the token.{' '}
      {stripe?.live
        ? `Card payments run through Stripe in ${stripe.mode === 'live' ? 'live' : 'test'} mode, and an instalment is marked received only on Stripe's signed confirmation.`
        : 'Stripe is not connected, so instalments are invoiced and recorded by hand.'}{' '}
      File uploads from customers are not live yet.
    </Notice>
  );
}
