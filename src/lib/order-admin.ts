import { getPaymentPlan } from '@/config/payments';

import { isPlanEligible, planTotal, scheduleFor } from './payments';
import {
  ORDER_STATUSES,
  buildPayment,
  jobOf,
  paymentOf,
  type Order,
  type OrderJob,
  type OrderPayment,
  type OrderStatus,
} from './order-types';
import type { OrderPatch } from './store';
import { stripeLive } from './stripe';

/**
 * The rules for the one privileged write in the app: the studio changing an
 * order after it was submitted.
 *
 * Every field is checked here rather than in the route, and a change that
 * would make the record dishonest is refused with a reason instead of being
 * quietly adjusted. In particular: money that has already been marked as
 * received is immutable — the price and the plan cannot be rewritten
 * underneath a payment someone has recorded.
 */

export interface AdminPatchBody {
  status?: string;
  /** Agreed price, for a quoted job or a renegotiated one. */
  amount?: number | null;
  job?: {
    dueAt?: string | null;
    owner?: string | null;
    deliveryUrl?: string | null;
    milestones?: { id: string; done: boolean }[];
  };
  /** Appended to the job's note history with a timestamp. */
  note?: string;
  payment?: {
    planId?: string;
    instalments?: { id: string; paid: boolean; method?: string | null }[];
  };
}

export type PatchOutcome = { ok: true; patch: OrderPatch } | { ok: false; status: number; message: string };

const MAX_AMOUNT = 10_000_000;
const MAX_NOTE = 2000;
const MAX_NOTES_KEPT = 200;

function cleanString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length > 0 ? trimmed : null;
}

/** An http(s) URL, or null. Anything else is rejected rather than stored. */
function cleanUrl(value: unknown): string | null | undefined {
  if (value === null) return null;
  const text = cleanString(value, 2048);
  if (text === null) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function cleanDate(value: unknown): string | null | undefined {
  if (value === null) return null;
  const text = cleanString(value, 40);
  if (text === null) return null;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString();
}

function anyPaid(payment: OrderPayment | null): boolean {
  return Boolean(payment?.schedule.some((row) => row.paidAt));
}

/**
 * Re-cuts the schedule for a new total or a new plan, carrying nothing over:
 * only ever called when no instalment has been marked as received.
 */
function repriced(planId: string, amount: number): OrderPayment | null {
  const plan = getPaymentPlan(planId);
  if (!plan) return null;
  return {
    planId: plan.id,
    planName: plan.name,
    payable: planTotal(plan, amount),
    schedule: scheduleFor(plan.id, amount),
    provider: stripeLive() ? 'stripe' : null,
    live: stripeLive(),
  };
}

export function applyAdminPatch(order: Order, body: AdminPatchBody): PatchOutcome {
  const patch: OrderPatch = {};
  const now = new Date().toISOString();

  /* ---- status ---------------------------------------------------------- */
  if (body.status !== undefined) {
    const status = String(body.status) as OrderStatus;
    if (!ORDER_STATUSES.includes(status)) {
      return { ok: false, status: 422, message: `Status must be one of: ${ORDER_STATUSES.join(', ')}.` };
    }
    patch.status = status;
  }

  /* ---- agreed amount --------------------------------------------------- */
  let amount = order.amount;
  if (body.amount !== undefined) {
    if (anyPaid(paymentOf(order))) {
      return {
        ok: false,
        status: 409,
        message:
          'An instalment on this order is already marked as received, so the price cannot be changed. ' +
          'Unmark the instalment first, or raise a separate order for the difference.',
      };
    }
    if (body.amount === null) {
      amount = null;
      patch.amount = null;
      patch.payment = null;
    } else {
      const value = Number(body.amount);
      if (!Number.isFinite(value) || value < 0 || value > MAX_AMOUNT) {
        return { ok: false, status: 422, message: `Amount must be a number between 0 and ${MAX_AMOUNT}.` };
      }
      amount = Math.round(value);
      patch.amount = amount;
      /* A priced order always carries a schedule that matches its price. */
      patch.payment =
        buildPayment(paymentOf(order)?.planId ?? null, amount, {
          provider: stripeLive() ? 'stripe' : null,
          live: stripeLive(),
        }) ?? null;
    }
  }

  /* ---- payment plan and recorded instalments --------------------------- */
  if (body.payment) {
    let payment = (patch.payment ?? paymentOf(order)) as OrderPayment | null;

    if (body.payment.planId !== undefined) {
      if (amount === null) {
        return {
          ok: false,
          status: 409,
          message: 'Set an agreed amount before choosing a payment plan — a plan needs a total to divide.',
        };
      }
      if (anyPaid(payment)) {
        return {
          ok: false,
          status: 409,
          message: 'An instalment is already marked as received, so the plan cannot be changed.',
        };
      }
      if (!isPlanEligible(body.payment.planId, amount)) {
        return { ok: false, status: 422, message: 'That payment plan is not available at this amount.' };
      }
      payment = repriced(body.payment.planId, amount);
    }

    if (body.payment.instalments) {
      if (!payment) {
        return {
          ok: false,
          status: 409,
          message: 'This order has no payment schedule yet, so there is no instalment to record.',
        };
      }
      const updates = body.payment.instalments;
      const schedule = payment.schedule.map((row) => {
        const change = updates.find((item) => item.id === row.id);
        if (!change) return row;
        if (!change.paid) return { ...row, paidAt: null, method: null };
        return {
          ...row,
          /* Keep the original timestamp if it is already marked paid. */
          paidAt: row.paidAt ?? now,
          method: cleanString(change.method, 60) ?? row.method,
        };
      });
      const unknown = updates.filter((item) => !payment?.schedule.some((row) => row.id === item.id));
      if (unknown.length > 0) {
        return {
          ok: false,
          status: 422,
          message: `No instalment on this order with id: ${unknown.map((item) => item.id).join(', ')}.`,
        };
      }
      payment = { ...payment, schedule };
    }

    patch.payment = payment;
  }

  /* ---- job tracking ---------------------------------------------------- */
  if (body.job || body.note !== undefined) {
    const current: OrderJob = jobOf(order);
    const next: OrderJob = {
      dueAt: current.dueAt,
      owner: current.owner,
      deliveryUrl: current.deliveryUrl,
      milestones: current.milestones,
      notes: current.notes,
    };

    if (body.job?.dueAt !== undefined) {
      const due = cleanDate(body.job.dueAt);
      if (due === undefined) return { ok: false, status: 422, message: 'Due date is not a valid date.' };
      next.dueAt = due;
    }

    if (body.job?.owner !== undefined) {
      next.owner = body.job.owner === null ? null : cleanString(body.job.owner, 80);
    }

    if (body.job?.deliveryUrl !== undefined) {
      const url = cleanUrl(body.job.deliveryUrl);
      if (url === undefined) {
        return { ok: false, status: 422, message: 'Delivery link must be an http or https URL.' };
      }
      next.deliveryUrl = url;
    }

    if (body.job?.milestones) {
      const changes = body.job.milestones;
      const unknown = changes.filter((item) => !current.milestones.some((m) => m.id === item.id));
      if (unknown.length > 0) {
        return {
          ok: false,
          status: 422,
          message: `No delivery stage with id: ${unknown.map((item) => item.id).join(', ')}.`,
        };
      }
      next.milestones = current.milestones.map((milestone) => {
        const change = changes.find((item) => item.id === milestone.id);
        if (!change) return milestone;
        if (!change.done) return { ...milestone, doneAt: null };
        return { ...milestone, doneAt: milestone.doneAt ?? now };
      });
    }

    if (body.note !== undefined) {
      const text = cleanString(body.note, MAX_NOTE);
      if (!text) return { ok: false, status: 422, message: 'A note needs some text.' };
      next.notes = [{ at: now, body: text }, ...current.notes].slice(0, MAX_NOTES_KEPT);
    }

    patch.job = next;
  }

  if (Object.keys(patch).length === 0) {
    return { ok: false, status: 422, message: 'Nothing to change in that request.' };
  }

  return { ok: true, patch };
}
