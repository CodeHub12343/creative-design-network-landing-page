/**
 * Business configuration. Everything a non-developer should be able to change
 * lives here. `null` means "not supplied yet" — the UI renders a visible
 * placeholder and keeps dependent actions disabled rather than inventing a value.
 */

export const site = {
  name: 'Creative Design Networks',
  shortName: 'CDN',
  tagline: 'God Gives the Vision. We Build the Connections.',
  description:
    'Creative Design Networks designs and engineers websites, brands and digital products — then ships them. One studio from first sketch to live build.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.creativedesignnetworks.com',

  /** Currency symbol used by every price in the app. */
  currency: '$',

  /** How quickly enquiries are answered, e.g. "one working day". */
  responseWindow: null as string | null,

  /** Email is the only channel. No phone or WhatsApp by choice. */
  contact: {
    email: 'hello@creativedesignnetwork.com',
  },

  social: [
    { label: 'Instagram', href: null as string | null },
    { label: 'X', href: null as string | null },
    { label: 'LinkedIn', href: null as string | null },
  ],

  /** Where submitted orders are delivered. Both are read server-side only. */
  notifications: {
    ownerEmail: process.env.ORDER_NOTIFY_EMAIL ?? null,
    webhookUrl: process.env.ORDER_NOTIFY_WEBHOOK ?? null,
  },

  /** Budget bands offered in the enquiry form, lowest first. The LAST entry is
   * the default, so an untouched form reports "not answered" rather than the
   * cheapest band. Derived from the price list in pricing.ts: the smallest
   * package starts at $350, the largest at $1,490, and a package plus add-ons
   * passes $1,500. */
  budgetBands: ['Under $500', '$500–$1,000', '$1,000–$1,500', 'Over $1,500', 'Not sure'],

  timelines: [
    { id: 'asap', label: 'As soon as possible' },
    { id: 'weeks', label: 'In 2–4 weeks' },
    { id: 'months', label: 'In 1–3 months' },
    { id: 'flex', label: 'Flexible' },
  ],

  nav: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/#about' },
    { label: 'Services', href: '/services', note: '+ PRICING' },
    { label: 'Our work', href: '/work' },
    { label: 'How it works', href: '/#process' },
    { label: 'Contact', href: '/#contact' },
  ],
} as const;

/**
 * The featured innovation slot. Swap the contents for any future project;
 * the service business does not depend on it. The campaign CTA stays disabled
 * until `campaignUrl` holds a verified link.
 */
export const featuredInnovation = {
  enabled: true,
  name: 'Sphere of Kings',
  status: 'IN DEVELOPMENT',
  /** One honest paragraph, owner-written. */
  summary:
    'A seven-in-one spherical gaming system that brings multiple board games into a single physical product — extended by digital gameplay, interactive experiences and a growing creator ecosystem.',
  /** Precisely what CDN did on the project. */
  role: 'CDN is the parent company behind it, leading product concept, the website, the game platform and the creator ecosystem.',
  services: 'Product concept · Web build · Game platform · Creator tools · UI/UX · Commerce',
  /** The live project site. Verified, so it is linked. */
  siteUrl: 'https://www.sphereofkings.com/',
  /** Still null: the campaign CTA stays disabled until the real URL is approved. */
  campaignUrl: null as string | null,
  image: '/work/sphere-of-kings.webp',
} as const;

export function placeholder(value: string | null, fallback: string) {
  return value ?? fallback;
}
