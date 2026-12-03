import {
  DEFAULT_PLAN_ID,
  getPaymentPlan,
  paymentPlans,
  type PaymentPlan,
  type PaymentPlanId,
} from '@/config/payments';

/**
 * Payment plan maths. Pure and dependency-free, so the browser can show the
 * exact schedule the server stores — the client's arithmetic is never trusted,
 * it is simply the same function.
 */

export interface ScheduledInstalment {
  id: string;
  label: string;
  due: string;
  amount: number;
  /**
   * Set when the money is confirmed received: by Stripe's signed webhook, or
   * by the studio recording a transfer by hand. Never set by a customer and
   * never set by the page that sends them to the checkout.
   */
  paidAt: string | null;
  /** Free text for a payment taken off the site: 'bank transfer', 'cash'. */
  method: string | null;
  /** Which route settled it. Null while unpaid. */
  provider: 'stripe' | 'manual' | null;
  /** The Stripe Checkout Session the customer was sent to, if any. */
  checkoutSessionId: string | null;
  /** Stripe's own id for the money, kept so a payment can be traced back. */
  paymentIntentId: string | null;
  /** The hosted Stripe URL to pay this instalment. Expires; Stripe says when. */
  payUrl: string | null;
  payUrlExpiresAt: string | null;
}

/** The total actually payable under a plan, including any configured surcharge. */
export function planTotal(plan: PaymentPlan, amount: number): number {
  if (plan.surchargePercent === 0) return Math.round(amount);
  return Math.round(amount * (1 + plan.surchargePercent / 100));
}

/** The plans offered for an order of this size. Quote-only orders get none. */
export function plansFor(amount: number | null): PaymentPlan[] {
  if (amount === null) return [];
  return paymentPlans.filter(
    (plan) =>
      (plan.minAmount === null || amount >= plan.minAmount) &&
      (plan.maxAmount === null || amount <= plan.maxAmount),
  );
}

export function isPlanEligible(planId: string | null, amount: number | null): boolean {
  if (amount === null || !planId) return false;
  return plansFor(amount).some((plan) => plan.id === planId);
}

/** The eligible plan to pre-select: the configured default, else the first. */
export function defaultPlanId(amount: number | null): PaymentPlanId | null {
  const eligible = plansFor(amount);
  if (eligible.length === 0) return null;
  const preferred = eligible.find((plan) => plan.id === DEFAULT_PLAN_ID);
  return (preferred ?? eligible[0]).id;
}

/**
 * The instalments for a plan at a given total.
 *
 * Each instalment is rounded to a whole unit and the last one absorbs the
 * remainder, so the schedule always sums to the payable total exactly — a
 * customer can never be billed a rounding error more or less than the price.
 */
export function scheduleFor(planId: string | null, amount: number | null): ScheduledInstalment[] {
  const plan = getPaymentPlan(planId);
  if (!plan || amount === null) return [];

  const total = planTotal(plan, amount);
  const rows: ScheduledInstalment[] = [];
  let allocated = 0;

  plan.instalments.forEach((rule, index) => {
    const last = index === plan.instalments.length - 1;
    const value = last ? total - allocated : Math.round(total * rule.share);
    allocated += value;
    rows.push({
      id: rule.id,
      label: rule.label,
      due: rule.due,
      amount: value,
      paidAt: null,
      method: null,
      provider: null,
      checkoutSessionId: null,
      paymentIntentId: null,
      payUrl: null,
      payUrlExpiresAt: null,
    });
  });

  return rows;
}

export function paidTotal(schedule: ScheduledInstalment[]): number {
  return schedule.filter((row) => row.paidAt).reduce((sum, row) => sum + row.amount, 0);
}

export function outstandingTotal(schedule: ScheduledInstalment[]): number {
  return schedule.filter((row) => !row.paidAt).reduce((sum, row) => sum + row.amount, 0);
}

export function isSettled(schedule: ScheduledInstalment[]): boolean {
  return schedule.length > 0 && schedule.every((row) => Boolean(row.paidAt));
}
