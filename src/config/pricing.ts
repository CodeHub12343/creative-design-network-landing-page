/**
 * PLACEHOLDER PRICING CONFIG — the single source of truth for the catalogue,
 * the service detail pages and the order total.
 *
 * Every `from` / `price` figure below is a PLACEHOLDER, not a Creative Design
 * Networks price. Replace the numbers with real ones, or set `from: null` to
 * make a service quote-only. The UI badges placeholder pricing wherever it is
 * shown, so nothing misleads a customer before the numbers are set.
 */

export type CategoryId = 'web' | 'brand' | 'product' | 'motion';

export interface Category {
  id: CategoryId;
  label: string;
  /** Catalogue filter label. */
  short: string;
  blurb: string;
  /** Accent token name from the theme. */
  accent: 'cyan' | 'violet' | 'gold' | 'ember';
}

export interface Package {
  id: string;
  name: string;
  tag: string;
  price: number;
  items: string[];
}

export interface Extra {
  id: string;
  name: string;
  price: number;
}

export interface Service {
  slug: string;
  category: CategoryId;
  name: string;
  /** Short line used on catalogue cards. */
  deliverables: string;
  turnaround: string;
  /** Starting price, or null for quote-only. */
  from: number | null;
  /** Long-form detail used on the service page. */
  summary: string;
  revisions: string;
  aftercare: string;
  includes: string[];
  packages: Package[];
  extras: Extra[];
}

export const categories: Category[] = [
  {
    id: 'web',
    label: 'Websites & digital',
    short: 'Web',
    blurb: 'Pages and stores that load fast and sell on a phone.',
    accent: 'cyan',
  },
  {
    id: 'brand',
    label: 'Brand & identity',
    short: 'Brand',
    blurb: 'Marks, type, colour, rules.',
    accent: 'violet',
  },
  {
    id: 'product',
    label: 'Product & app UI',
    short: 'Product',
    blurb: 'Flows, screens, systems.',
    accent: 'gold',
  },
  {
    id: 'motion',
    label: 'Motion & launch',
    short: 'Motion',
    blurb: 'Campaign, crowdfunding and explainer assets.',
    accent: 'ember',
  },
];

const standardExtras: Extra[] = [
  { id: 'copy', name: 'Copywriting', price: 600 },
  { id: 'motion', name: 'Animated hero', price: 450 },
  { id: 'care', name: '3 months care', price: 300 },
];

export const services: Service[] = [
  {
    slug: 'business-website',
    category: 'web',
    name: 'Business website',
    deliverables: 'Up to 6 pages, CMS-ready structure, SEO basics.',
    turnaround: '3–4 WEEKS',
    from: 900,
    summary:
      'A complete company site — positioning, structure, design and build. Laid out for a phone first, then opened up for desktop.',
    revisions: '2 rounds',
    aftercare: '14 days',
    includes: [
      'Page plan built around what customers come for',
      'Mobile-first design, then tablet and desktop',
      'Responsive build, forms, analytics, SEO basics',
      'Launch, walkthrough and 14 days of fixes',
    ],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'LEAN START',
        price: 900,
        items: ['Up to 4 pages', 'One revision round', 'Launch and handover'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 1200,
        items: ['Up to 8 pages', 'CMS-ready structure', 'Two revision rounds'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'FULL BUILD',
        price: 1450,
        items: ['Unlimited core pages', 'Custom motion design', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'landing-page-build',
    category: 'web',
    name: 'Landing page build',
    deliverables: 'One-page responsive build, forms, analytics, launch.',
    turnaround: '7–10 DAYS',
    from: 650,
    summary:
      'One page that does one job: explain the offer and collect the enquiry. Built to load fast on a phone and to be measured.',
    revisions: '1 round',
    aftercare: '14 days',
    includes: [
      'Message and section order agreed up front',
      'Mobile-first design and build',
      'Form handling and analytics',
      'Launch and handover',
    ],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'ONE PAGE',
        price: 650,
        items: ['Single page', 'One revision round', 'Form and analytics'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 950,
        items: ['Single page with motion', 'Two revision rounds', 'A/B-ready sections'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'CAMPAIGN',
        price: 1250,
        items: ['Campaign page set', 'Custom motion design', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'ecommerce-store',
    category: 'web',
    name: 'E-commerce store',
    deliverables: 'Catalogue, cart, checkout, order notifications.',
    turnaround: '4–6 WEEKS',
    from: 1000,
    summary:
      'A store built around the buying decision: findable products, a checkout that does not lose people, and order notifications that reach you.',
    revisions: '2 rounds',
    aftercare: '30 days',
    includes: [
      'Catalogue and collection structure',
      'Product, cart and checkout design',
      'Payment provider integration',
      'Order notifications and handover',
    ],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'STARTER',
        price: 1000,
        items: ['Up to 25 products', 'One payment provider', 'One revision round'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 1250,
        items: ['Up to 150 products', 'Discounts and shipping rules', 'Two revision rounds'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'FULL BUILD',
        price: 1490,
        items: ['Unlimited catalogue', 'Custom merchandising', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'brand-identity-kit',
    category: 'brand',
    name: 'Brand identity kit',
    deliverables: 'Logo system, colour, type, usage rules, exports.',
    turnaround: '2–3 WEEKS',
    from: 700,
    summary:
      'The identity and the rules that keep it consistent everywhere — not a logo on its own.',
    revisions: '2 rounds',
    aftercare: '14 days',
    includes: [
      'Primary mark and lockups',
      'Colour and type system',
      'Usage rules and do-nots',
      'Export pack for print and screen',
    ],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'MARK ONLY',
        price: 700,
        items: ['Primary mark', 'Colour and type', 'One revision round'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 1000,
        items: ['Full logo system', 'Usage rules', 'Two revision rounds'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'FULL SYSTEM',
        price: 1350,
        items: ['Identity system', 'Applications and templates', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'logo-and-mark',
    category: 'brand',
    name: 'Logo + mark',
    deliverables: 'Primary mark, lockups, favicon, social avatars.',
    turnaround: '7 DAYS',
    from: 350,
    summary: 'One mark, drawn properly, with the lockups and exports you actually need.',
    revisions: '2 rounds',
    aftercare: '7 days',
    includes: ['Primary mark', 'Horizontal and stacked lockups', 'Favicon and avatars', 'Vector exports'],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'ONE ROUTE',
        price: 350,
        items: ['One design route', 'One revision round', 'Vector exports'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 550,
        items: ['Two design routes', 'Two revision rounds', 'Full export pack'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'EXTENDED',
        price: 850,
        items: ['Three design routes', 'Motion version of the mark', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'product-ui-ux',
    category: 'product',
    name: 'Product UI / UX design',
    deliverables: 'Flows, key screens, states, handoff-ready file.',
    turnaround: '3–5 WEEKS',
    from: 950,
    summary:
      'The interface for an app or software product: the flows people move through, every screen state, ready for engineering.',
    revisions: '2 rounds',
    aftercare: '14 days',
    includes: [
      'Flows and information structure',
      'Key screens, mobile first',
      'Empty, loading and error states',
      'Handoff-ready design file',
    ],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'CORE FLOW',
        price: 950,
        items: ['One core flow', 'Up to 10 screens', 'One revision round'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 1200,
        items: ['Three flows', 'Up to 30 screens', 'Two revision rounds'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'FULL PRODUCT',
        price: 1450,
        items: ['Whole product surface', 'Design system included', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'design-system',
    category: 'product',
    name: 'Design system',
    deliverables: 'Tokens, components, docs, light + dark.',
    turnaround: '3 WEEKS',
    from: 800,
    summary:
      'Tokens, components and documentation so your team builds consistently without asking a designer each time.',
    revisions: '2 rounds',
    aftercare: '30 days',
    includes: [
      'Colour, type and spacing tokens',
      'Core component set',
      'Light and dark themes',
      'Written documentation',
    ],
    packages: [
      {
        id: 'essential',
        name: 'Essential',
        tag: 'FOUNDATIONS',
        price: 800,
        items: ['Tokens and type scale', 'Ten components', 'One revision round'],
      },
      {
        id: 'standard',
        name: 'Standard',
        tag: 'MOST ORDERED',
        price: 1100,
        items: ['Full token set', 'Thirty components', 'Documentation site'],
      },
      {
        id: 'signature',
        name: 'Signature',
        tag: 'IN CODE',
        price: 1400,
        items: ['Coded component library', 'Theming and docs', 'Priority scheduling'],
      },
    ],
    extras: standardExtras,
  },
  {
    slug: 'motion-launch-pack',
    category: 'motion',
    name: 'Motion + launch pack',
    deliverables: 'Campaign graphics, explainer, crowdfunding assets.',
    turnaround: 'QUOTED',
    from: null,
    summary:
      'Launch and campaign assets — graphics, an animated explainer, crowdfunding material. Scoped and quoted per campaign.',
    revisions: 'Agreed per scope',
    aftercare: 'Agreed per scope',
    includes: [
      'Campaign graphic set',
      'Animated explainer',
      'Crowdfunding page assets',
      'Delivery in the formats each platform needs',
    ],
    packages: [],
    extras: standardExtras,
  },
];

/** Shown under the catalogue — true of every project, whatever the package. */
/**
 * The five services the landing page shows before sending people to the full
 * catalogue. An editorial choice, not a slice of the array: one from each of
 * the four categories plus a second web option, so the preview shows the whole
 * range of work and the whole range of price, including a quoted service.
 * Reorder or swap these and the home page follows; the first is the feature.
 */
export const homeServiceSlugs = [
  'business-website',
  'brand-identity-kit',
  'product-ui-ux',
  'landing-page-build',
  'motion-launch-pack',
] as const;

export const alwaysIncluded = [
  'Mobile-first design',
  'Real device testing',
  'Accessibility checks',
  'Handover you own',
];

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export function getCategory(id: CategoryId): Category {
  return categories.find((category) => category.id === id) ?? categories[0];
}

export function isQuoteOnly(service: Service): boolean {
  return service.from === null || service.packages.length === 0;
}
