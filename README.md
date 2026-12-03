# Creative Design Networks

Mobile-first site for Creative Design Networks: brand introduction, service
catalogue with pricing, portfolio, and a working order flow.

Built with **Next.js (App Router) + TypeScript + styled-components**. Every
screen is a direct port of the mobile artboards from the design canvas — same
type sizes, spacing, colours and interactions.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm run build   # production build
npm run start   # serve the build
npm run typecheck
```

Three deliberate layouts, not one that stretches:

| Width | Layout |
| --- | --- |
| 320–479 | Single column in reading order — badge, headline, lede, the network graphic in full, then the actions. Edge-bleeding panels, swipeable rails. Type scales down at 320. |
| 480–599 | The column grows with the viewport; gutters widen. |
| 600–767 | Phone landscape / small tablet. The about panels and process steps leave their edge-bleed and pair up as cards; the order screens settle into a 560px reading column. |
| 768–1023 | Tablet. Expanded nav, hero becomes a two-column grid (copy and actions left, graphic right), about / featured / work feature two-up, capabilities 2×2. |
| 1024+ | Desktop. Capabilities four across, process five across, work slots three up, and the services table replaces the card rail. |

Nothing is pinned to a fixed column width, so there is no dead zone where a
500px or 700px window shows a narrow strip. Gutters come from one `--gutter`
custom property (20 → 24 → 28 → `clamp(32px, 5vw, 56px)` → 80px), and every
full-bleed element offsets by `calc(var(--gutter) * -1)`, so bleeds stay
aligned at every width. Breakpoints live in `src/styles/media.ts`. Checked at
320 / 375 / 390 / 424 / 480 / 500 / 600 / 700 / 767 / 768 / 1024 / 1280 / 1440
with no horizontal overflow.

The order flow, service detail and confirmation screens have no desktop
artboard, so above 768px they stay a centred 560px column rather than a layout
nobody designed.

## Where things live

```
src/
  app/                     routes
    page.tsx               home — sections 01→10 in canvas order
    services/              catalogue
    services/[slug]/       service detail with tabbed packages
    work/                  portfolio
    order/                 three-step order flow
    order/confirmation/    post-submission screen
    api/orders/            order submission, and the owner's list
    api/orders/[reference]/ read one order; the studio's one privileged write
    api/enquiries/         quote enquiries
    api/payments/status/   can this site take a card right now
    api/webhooks/stripe/   the only place money is marked received
    pay/                   where Stripe sends the customer back
    admin/                 studio portal, gated by ADMIN_TOKEN
    admin/orders/          incoming orders
    admin/jobs/            jobs in flight
    admin/archive/         completed work
  components/
    brand/                 the infinity mark and network composition
    layout/                header, mobile nav overlay, footer, page shell
    sections/              hero, about, capabilities, catalogue, work, process,
                           featured innovation, enquiry form, final CTA
    order/                 service detail, order flow, confirmation
    admin/                 portal shell, overview, orders, jobs, archive
  config/                  ← everything the business owns
  lib/                     order-types and payments (pure, shared with the
                           browser), orders (server), order-admin (the rules
                           for the studio's writes), stripe, store, notify,
                           rateLimit, admin
  styles/                  theme tokens, global styles, shared primitives
```

## Configuration — change these, not the components

| File | What it holds |
| --- | --- |
| `src/config/site.ts` | Name, tagline, contact details, socials, response window, budget bands, timelines, navigation, and the featured-innovation slot |
| `src/config/pricing.ts` | Categories, services, packages, extras, turnarounds — the single source for the catalogue, detail pages and order total |
| `src/config/payments.ts` | Payment plans and their instalment splits, the Stripe currency, and notes on third-party instalment credit |
| `src/config/workflow.ts` | The delivery stages a job is tracked against in the portal, and when an untouched order is flagged |
| `src/config/projects.ts` | Portfolio entries; `published: false` renders a structural slot |
| `src/styles/theme.ts` | Colours, type, spacing, radii, breakpoints |

### Placeholders, deliberately visible

Anything in `[SQUARE BRACKETS]` is an unset config value and renders as a
visible placeholder rather than invented content:

- **Prices are placeholders.** Every figure in `pricing.ts` is a stand-in, and
  the UI says so wherever prices appear. Replace the numbers, or set
  `from: null` and empty `packages` to make a service quote-only.
- **No invented work.** The portfolio ships with empty slots. The featured
  innovation has no summary or role until you write them.
- **The Kickstarter button is disabled** until `featuredInnovation.campaignUrl`
  holds a verified link.
- **Payment plans are placeholder terms.** The splits in `payments.ts` are the
  studio's own terms, not a fact about the business - confirm them before the
  site goes live.
- Contact details, socials and the response window are `null` until supplied.

## Ordering

The order flow is live end to end. Copy `.env.example` to `.env.local` first.

### What happens on submit

1. **Rate limit** — 5 submissions per minute per IP (`src/lib/rateLimit.ts`),
   `429` beyond that.
2. **Validation** — the same rules run in the browser and again on the server
   (`src/lib/order-types.ts`), returning `422` with per-field messages.
3. **Pricing** — the total is computed from `config/pricing.ts` server-side.
   Nothing about money is taken from the request body.
4. **Idempotency** — the flow generates a key when it opens; a repeat returns
   the original reference with `duplicate: true` instead of a second order.
5. **Persistence** — the order is saved with a reference (`CDN-2026-XXXXXX`)
   and a status. If it cannot be saved, the API returns `503` and the customer
   sees the failure with the form intact.
6. **Notification** — the studio is alerted. A failed alert does *not* reject a
   stored order; it is logged, flagged as `notificationPending`, and the
   confirmation screen tells the customer to quote their reference.

### Storage

Orders go through the `OrderStore` interface in `src/lib/store.ts`
(`create`, `findByIdempotencyKey`, `get`, `list`, `setStatus`). Three drivers:

| `ORDER_STORE` | Driver |
| --- | --- |
| `mongo` | MongoDB / Atlas (`src/lib/store.mongo.ts`). Deploys anywhere, serverless included. Picked automatically when `MONGODB_URI` is set. |
| `file` | `./data/orders.json` — atomic temp-file writes behind a write queue. Fine on a VPS or a container with a volume, **not** on an ephemeral filesystem. |
| `none` | Rejects submissions with an honest `503` rather than losing them. |

The Mongo driver caches its client on `globalThis`, so a warm serverless
invocation reuses the connection pool, and it creates three indexes on first
use: unique on `reference`, unique and partial on `idempotencyKey`, and
`submittedAt` descending for the admin list. Duplicate references and replayed
idempotency keys are therefore refused by the database, not just the app.

### Notification

Both transports are optional and dependency-free:

- `ORDER_NOTIFY_WEBHOOK` — JSON POST to Slack, Discord, Zapier, n8n or your own
  endpoint
- `RESEND_API_KEY` + `ORDER_NOTIFY_EMAIL` + `ORDER_FROM_EMAIL` — email via
  Resend's HTTP API

## The studio portal

`/admin` is the team's side of the site. Nothing links to it, every page is
`noindex, nofollow, nocache`, and it opens only with `ADMIN_TOKEN` (16+ chars,
compared with `timingSafeEqual`). The token is held in `sessionStorage` for
that tab alone - never a cookie, never the URL - and "Lock portal" clears it.
Without the variable set, every admin route returns `503`.

| Tab | What it is for |
| --- | --- |
| **Overview** | Counts, money recorded and outstanding, and a "needs attention" list: orders untouched past `attentionAfterHours`, overdue jobs, work in progress with nothing paid, delivered jobs still owed money. |
| **Incoming** | Every stored order, filtered to the ones waiting on us. Set the agreed price on quoted work, read the brief, move the status. |
| **Jobs** | Confirmed and in-progress work, soonest target date first: the stage checklist, owner, target date, staging link and a note history. |
| **Completed** | Delivered and cancelled jobs as a record - what was delivered, what was received - read-only until deliberately reopened. |

Every figure on those pages is counted from the stored orders. There is no
second source of truth to drift, and nothing is projected or estimated.

```
GET   /api/orders              list                       x-admin-token
GET   /api/orders/:reference   one order                  x-admin-token
PATCH /api/orders/:reference   status / amount / job /    x-admin-token
                               payment / note
```

Every `PATCH` rule lives in `src/lib/order-admin.ts`, not in the route or the
components, and a refused change says why. The rule that matters most: **money
already marked as received is immutable.** Neither the price nor the plan can be
rewritten under a recorded payment - unmark it first, deliberately.

Delivery stages come from `src/config/workflow.ts` and are reconciled on every
read, so adding or removing a stage never corrupts a job that is already
running.

## Paying for an order

Money moves through **Stripe Checkout, one hosted session per instalment**.
Card details are entered on Stripe and never touch this site or this server,
and an instalment is marked as received by exactly one thing: Stripe's signed
webhook. Not the page the customer lands on, not the act of sending a link.

### The plans

`src/config/payments.ts` holds them: pay in full, two instalments (50/50) or
three (40/30/30, offered from $800 up). These are CDN's own terms, not a
lender's - no credit agreement, no interest, no fee. The customer picks one on
the review step and sees the exact schedule before submitting; the server
prices it again from the config and stores that, so the page's arithmetic is
never trusted. Instalments sum to the total exactly - the last one absorbs the
rounding.

### Taking a payment

1. The studio opens the order in the portal and presses **Payment link** on an
   instalment. The server builds a Stripe Checkout Session from the *stored*
   amount - the request says which instalment, never how much - and saves the
   returned URL against it.
2. The studio sends that link. It is unguessable and Stripe expires it.
3. The customer pays on Stripe and lands back on `/pay/complete`, which says
   Stripe has the payment and stops there, because that is all it knows.
4. Stripe POSTs `checkout.session.completed` to `/api/webhooks/stripe`. The
   signature is verified, the instalment is marked paid with Stripe's payment
   intent id, the link is cleared, and the studio is notified.

The link is created by the studio rather than the customer on purpose: a public
endpoint keyed on an order reference would let anyone who guessed a reference
read back what a client is paying.

### Why the webhook is the only source of truth

- Retries and duplicate events are expected, so marking paid is idempotent: an
  instalment already paid keeps its original timestamp.
- If the order cannot be saved, the webhook returns `500` so Stripe retries. A
  `200` from it means *recorded*, never *received the message*.
- Delayed methods (bank debits) are not recorded on `completed` unless the
  session really is paid; they wait for `async_payment_succeeded`.
- A payment taken off-site - a bank transfer, say - is still marked by hand in
  the portal, and the row says `recorded by hand` rather than `paid through
  Stripe`. The two are never shown as the same thing.

### Afterpay, Klarna and the rest

Not configured in this codebase, deliberately. They are consumer **lenders**,
enabled per account in the Stripe Dashboard under Settings > Payment methods;
Checkout then offers whichever ones the customer and the amount qualify for,
with no code change here. Worth knowing before you enable them: they are
consumer-facing, region-restricted (US, CA, AU, NZ, UK) and capped per
transaction, so a business client buying a $1,450 build is often not eligible,
and Stripe decides that at the checkout rather than us.

### With no Stripe keys set

Liveness is derived from `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`
existing - there is no flag to get wrong, and a secret key without a webhook
secret counts as **not connected**, because money could leave an account with
nothing to record it. With neither set:

- no card details are collected anywhere, and no checkout is offered
- the order flow says each instalment is invoiced, not charged, and asks the
  server rather than trusting a build-time value
- "received" in the portal is a record kept by hand, and the portal says so in
  those words

The portal also shows a standing warning while the keys are **test** keys, so
nobody mistakes a test payment for a real one.

### Still not implemented, by design

**File uploads** - the field is disabled until object storage is configured.
**Refunds** - issued in the Stripe Dashboard. The portal shows what was
received; it does not reverse anything, so a refund is recorded by unmarking
the instalment and noting why.
**Customer self-service** - there is no customer login. A payment link is sent
by the studio rather than fetched by the customer, which is why no public
endpoint will tell you what an order owes.

## Accessibility and performance notes

- Real `button`, `a`, `input` and `label` elements throughout; focus is a 2px
  cyan ring at 2px offset, never removed
- Touch targets ≥44px, primary actions 52–58px
- Text contrast measured against the ink ground (see `theme.ts` comments)
- Transform/opacity transitions only, all disabled under
  `prefers-reduced-motion`
- No image assets yet — the brand marks are inline SVG, so the first load is
  HTML, CSS and fonts only

## Next

- Real project entries and images in `projects.ts`
- File uploads and a payment provider, when they are wanted

## Spacing and motion

**Vertical rhythm.** `--section-space` in `src/styles/GlobalStyle.ts` is the only
gap between landing sections: 64px on a phone, 80px from 600, `clamp(96px, 9vw,
128px)` from 768 and 144px from 1280. Sections read it as `theme.sectionSpace`
rather than hard-coding a number, so changing those four values re-spaces the
whole page.

**Scroll reveal.** `MotionRoot` (mounted once in the root layout) runs a single
IntersectionObserver over every element carrying `data-reveal` and sets
`data-shown` the first time it comes into view; the transition itself lives in
`GlobalStyle`. Opt an element in with the `reveal()` helper:

```tsx
import { reveal, revealWith } from '@/components/motion/reveal';

<Card {...reveal(120)} />                      // 120ms into the stagger
<div {...revealWith({ marginTop: 14 }, 70)} /> // keeps an existing inline style
```

Tune a single element with `--reveal-delay`, `--reveal-y` or `--reveal-scale`.

Three things to know:

- The markup ships **visible**. An inline script in the document head adds
  `.js-motion` before first paint, and that class is what arms the hidden state
  — so with JavaScript off nothing is hidden, and there is no flash. A timer in
  the same script removes the class if hydration never completes.
- `prefers-reduced-motion: reduce` reveals everything immediately and disables
  smooth scrolling.
- The reveal owns `transform` on the elements it is applied to, so those cards
  hover with border, wash and shadow (`hoverCard` in `src/styles/primitives.ts`)
  rather than a translate. Buttons, pills and links — which are not reveal
  targets — do lift on hover.

The hero is above the fold, so it animates on load instead: each block rises in
turn, the badge dot pulses and the network loop drifts slowly.

## Portfolio images

Project artwork lives in `public/work/` as WebP, pre-cropped to **16:10** at
1280 × 800. The sources are 16:9 composed scenes — wordmark left, device right
— so the crop is **centred** and only trims the 11% of width that 16:9 has over
16:10; anchoring left would cut the device out. One asset serves the featured
band, the innovation band and the queue thumbnails, and `next/image` picks the
width for each.

To add a project: drop a 16:10 WebP in `public/work/`, point the entry's
`image` at it in `src/config/projects.ts`, and it appears in the grid and the
filters. Leave `image: null` and the structural placeholder renders instead.

**Replacing an image at a path that already exists serves the old one.**
`next/image` caches optimised variants by URL, so overwriting a file keeps
serving the previous bytes until that cache is cleared. In development delete
`.next/cache/images`; a production `next build` regenerates it. Giving the new
file a new name avoids the problem entirely.

## The brand device

The hero uses the painted artwork at `public/brand/infinity-loop.webp`. Its
black backdrop is baked out into real alpha, so it composites over the hero's
cyan and violet glows instead of punching a rectangle through them — do the
same to any replacement rather than relying on `mix-blend-mode`. It is served
through `next/image` with `sizes`, so a phone gets a 340px variant, not the
1085px original.

Everywhere else — the header and footer wordmark, and the watermarks behind the
About statement, the featured work band and the final CTA — draws the vector of
the same curve from `src/components/brand/loop-geometry.ts`, which defines it
once as cubic segments and computes the node positions on it.

**The order flow is a wizard, not a long page**, so it does not use the scroll
reveal — each step is a screenful. `--block-space` is its rhythm (24px, 28px
from 600, 34px from 768), read as `theme.blockSpace`, and the motion marks the
*change of step* instead: the panel slides in from the side you are travelling
(`goToStep` records the direction), the trail rule fills, the step number and
title replay, and the running total lifts whenever the figure changes.

The service detail page does scroll, so its `Block`s reveal normally. The
confirmation screen is an arrival, so it animates on mount: the tick lands, then
the reference, then the three next-steps in turn.
