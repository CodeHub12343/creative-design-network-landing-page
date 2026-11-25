import type { CategoryId } from './pricing';

/**
 * Portfolio content. One entry per project; add an entry and it appears on the
 * work page and in the filters.
 *
 * `published` marks a project that is live and cleared to be shown as a case
 * study. Everything below is owner-supplied: no invented clients, outcomes or
 * endorsements, and `status` says plainly where each one actually stands.
 */

export interface Project {
  id: string;
  category: CategoryId;
  /** Null until the project is named publicly. */
  name: string | null;
  summary: string | null;
  /** Precisely what CDN delivered. */
  role: string | null;
  servicesDelivered: string | null;
  image: string | null;
  externalUrl: string | null;
  status: string;
  published: boolean;
  /** Taller slot in the staggered grid. */
  tall: boolean;
}

export const projects: Project[] = [
  {
    id: 'honestneed',
    category: 'web',
    name: 'HonestNeed',
    summary:
      'A platform connecting people who need assistance with people willing to provide it, through fundraising and task-based support.',
    role: null,
    servicesDelivered: null,
    externalUrl: null,
    image: '/work/honestneed.webp',
    status: 'In development · launch approval pending',
    published: false,
    tall: true,
  },
  {
    id: 'street-serve',
    category: 'product',
    name: 'Street Serve',
    summary:
      'A marketplace connecting customers, street sellers, vendors and consignment hubs in one commerce experience.',
    role: null,
    servicesDelivered: null,
    externalUrl: null,
    image: '/work/street-serve.webp',
    status: 'In development',
    published: false,
    tall: false,
  },
  {
    id: 'battle-buddies',
    category: 'product',
    name: 'Battle Buddies for Vets',
    summary:
      'A platform supporting veterans through technology, community connection and access to resources.',
    role: null,
    servicesDelivered: null,
    externalUrl: null,
    image: '/work/battle-buddies.webp',
    status: 'Concept and development',
    published: false,
    tall: true,
  },
];
