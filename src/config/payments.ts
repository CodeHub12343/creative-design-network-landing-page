/**
 * PLACEHOLDER PAYMENT CONFIG - the single source of truth for how an order can
 * be paid for.
 *
 * Two things live here and they are not the same thing:
 *
 * 1. CDN's own payment plans (`paymentPlans`). One order, split into
 *    instalments the studio charges separately. No lender, no credit, no
 *    interest. The splits and the due points below are PLACEHOLDERS - they
 *    are the studio's terms, so confirm them before the site goes live.
 *
 * 2. Third-party instalment credit (`consumerCredit`) - Afterpay / Clearpay,
 *    Klarna and the like, where a lender pays the studio up front and the
 *    customer repays the lender. Those are not configured here at all: they
 *    are switched on per account in the Stripe Dashboard, and Checkout then
 *    offers whichever ones apply. The entries below are notes on what to
 *    expect, not switches.
 *
 * How the money actually moves: each instalment gets its own Stripe Checkout
 * Session, so card details are entered on Stripe and never on this site, and
 * an instalment is marked paid only when Stripe's signed webhook says so.
 * Whether that is available is decided by the server from the Stripe keys
 * that exist (`src/lib/stripe.ts`) - there is no flag here to get it wrong.
 * With no keys, the plans still apply and the studio invoices by hand.
 */

export type PaymentPlanId = 'full' | 'split' | 'thirds';

export interface InstalmentRule {
  id: string;
  /** Shown to the customer as the name of this instalment. */
  label: string;
  /** When it falls due, in plain language. No invented calendar dates. */
  due: string;
  /** Fraction of the order total, 0–1. Each plan's shares must sum to 1. */
  share: number;
}

export interface PaymentPlan {
  id: PaymentPlanId;
  name: string;
  blurb: string;
  instalments: InstalmentRule[];
  /** Order total below which this plan is not offered. */
  minAmount: number | null;
  /** Order total above which this plan is not offered. */
  maxAmount: number | null;
  /** Added to the total for the convenience of splitting it. 0 = nothing added. */
  surchargePercent: number;
}

export const paymentPlans: PaymentPlan[] = [
  {
    id: 'full',
    name: 'Pay in full',
    blurb: 'One invoice, settled before the work starts.',
    instalments: [{ id: 'full', label: 'Full amount', due: 'On confirmation', share: 1 }],
    minAmount: null,
    maxAmount: null,
    surchargePercent: 0,
  },
  {
    id: 'split',
    name: 'Two instalments',
    blurb: 'Half to begin, half when the work is delivered.',
    instalments: [
      { id: 'deposit', label: 'Deposit', due: 'On confirmation', share: 0.5 },
      { id: 'balance', label: 'Balance', due: 'On delivery', share: 0.5 },
    ],
    minAmount: null,
    maxAmount: null,
    surchargePercent: 0,
  },
  {
    id: 'thirds',
    name: 'Three instalments',
    blurb: 'Spread across the start, the first review and delivery.',
    instalments: [
      { id: 'start', label: 'To begin', due: 'On confirmation', share: 0.4 },
      { id: 'review', label: 'Midway', due: 'At the first review', share: 0.3 },
      { id: 'final', label: 'Final', due: 'On delivery', share: 0.3 },
    ],
    // A three-way split is not worth the admin on the smallest jobs.
    minAmount: 800,
    maxAmount: null,
    surchargePercent: 0,
  },
];

export const DEFAULT_PLAN_ID: PaymentPlanId = 'split';

/**
 * The ISO currency Stripe charges in. It must agree with the symbol in
 * site.ts: change one and change the other, or the page and the charge will
 * disagree. Amounts are whole units in the config and converted to the
 * smallest unit for Stripe, which assumes a two-decimal currency - a
 * zero-decimal one (JPY, KRW) needs that conversion changed too.
 */
export const STRIPE_CURRENCY = 'usd';

export const payments = {
  /**
   * Card payment runs through Stripe Checkout, one hosted session per
   * instalment. Whether it is actually available is NOT configured here: it is
   * derived on the server from the Stripe keys that exist (see
   * `src/lib/stripe.ts`), so the site can never claim to take cards while the
   * server cannot reach Stripe. The browser asks /api/payments/status.
   */
  provider: 'stripe' as const,

  /** What the studio commits to, whichever plan is chosen. */
  terms: [
    'Each instalment is paid on its own, when it falls due.',
    'Card details are entered on Stripe, never on this site.',
    'Work begins once the first instalment clears.',
    'Scope and price are confirmed in writing before anything is charged.',
    'No interest and no fee for splitting a payment.',
  ],

  /**
   * Third-party instalment credit: Afterpay/Clearpay, Klarna, Affirm.
   *
   * These are LENDERS, not a split invoice. The lender pays the studio and the
   * customer repays the lender under a credit agreement. Nothing in this
   * codebase switches them on or off, and that is deliberate: they are enabled
   * per account in the Stripe Dashboard, and Stripe Checkout then offers
   * whichever ones the customer and the amount actually qualify for.
   *
   * So this is a record of what to expect, not a feature flag.
   */
  consumerCredit: {
    /** Turned on, or not, in the Stripe Dashboard. Never in code. */
    managedIn: 'the Stripe Dashboard, under Settings > Payment methods',
    options: [
      {
        id: 'afterpay',
        name: 'Afterpay / Clearpay',
        note:
          'Consumer-facing only, capped per transaction, and limited to the countries ' +
          'the method supports (US, CA, AU, NZ, UK). A business client buying a build ' +
          'is often not eligible, and Stripe decides that at the checkout, not us.',
      },
      {
        id: 'klarna',
        name: 'Klarna',
        note:
          'Consumer-facing and region-limited. The eligible amount is decided by ' +
          'Klarna at the checkout, not by us.',
      },
      {
        id: 'local',
        name: 'Local methods',
        note:
          'Bank transfers, wallets and local cards appear in Checkout wherever Stripe ' +
          'supports them for the account. An instalment settled off-site by transfer ' +
          'is recorded by hand in the portal instead.',
      },
    ],
  },
} as const;

export function getPaymentPlan(id: string | null | undefined): PaymentPlan | undefined {
  if (!id) return undefined;
  return paymentPlans.find((plan) => plan.id === id);
}
