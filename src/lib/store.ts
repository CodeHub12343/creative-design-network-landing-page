import { promises as fs } from 'node:fs';
import path from 'node:path';

import type { Order, OrderStatus } from './order-types';

/**
 * Order persistence.
 *
 * `OrderStore` is the seam: the JSON file driver below works out of the box on
 * a normal server, and a Postgres/Supabase/Mongo driver can replace it without
 * touching the API routes.
 *
 * The file driver writes to ./data/orders.json. That is real persistence on a
 * VPS, a container with a volume, or a local machine — but NOT on serverless
 * platforms with an ephemeral filesystem (Vercel, Netlify functions), where
 * each invocation may get a fresh disk. Set ORDER_STORE=none there until a
 * database driver is added, and submissions will fail honestly instead of
 * disappearing.
 */

export interface OrderStore {
  readonly name: string;
  /** Saves a new order. Returns false if the reference already exists. */
  create(order: Order): Promise<boolean>;
  /** Returns the order previously saved under this idempotency key, if any. */
  findByIdempotencyKey(key: string): Promise<Order | null>;
  get(reference: string): Promise<Order | null>;
  list(): Promise<Order[]>;
  setStatus(reference: string, status: OrderStatus): Promise<Order | null>;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'orders.json');

/** Serialises read-modify-write so concurrent requests cannot clobber the file. */
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

async function readAll(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function writeAll(orders: Order[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  // Write to a temp file and rename, so a crash mid-write cannot truncate the store.
  const temp = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(temp, JSON.stringify(orders, null, 2), 'utf8');
  await fs.rename(temp, DATA_FILE);
}

export const jsonFileStore: OrderStore = {
  name: 'json-file (./data/orders.json)',

  create(order) {
    return exclusive(async () => {
      const orders = await readAll();
      if (orders.some((existing) => existing.reference === order.reference)) return false;
      orders.push(order);
      await writeAll(orders);
      return true;
    });
  },

  async findByIdempotencyKey(key) {
    if (!key) return null;
    const orders = await readAll();
    return orders.find((order) => order.idempotencyKey === key) ?? null;
  },

  async get(reference) {
    const orders = await readAll();
    return orders.find((order) => order.reference === reference) ?? null;
  },

  async list() {
    const orders = await readAll();
    return orders.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  },

  setStatus(reference, status) {
    return exclusive(async () => {
      const orders = await readAll();
      const found = orders.find((order) => order.reference === reference);
      if (!found) return null;
      found.status = status;
      found.updatedAt = new Date().toISOString();
      await writeAll(orders);
      return found;
    });
  },
};

/** A store that accepts nothing, so submissions fail loudly rather than silently. */
const nullStore: OrderStore = {
  name: 'none (no persistence configured)',
  async create() {
    return false;
  },
  async findByIdempotencyKey() {
    return null;
  },
  async get() {
    return null;
  },
  async list() {
    return [];
  },
  async setStatus() {
    return null;
  },
};

/**
 * ORDER_STORE=mongo | file | none.
 *
 * With no explicit setting, MONGODB_URI picks Mongo and everything else falls
 * back to the JSON file. The Mongo driver is required lazily so the file and
 * null drivers never pull it into the bundle.
 */
export function getStore(): OrderStore {
  const explicit = process.env.ORDER_STORE?.toLowerCase();
  const driver = explicit || (process.env.MONGODB_URI ? 'mongo' : 'file');

  if (driver === 'none') return nullStore;

  if (driver === 'mongo') {
    if (!process.env.MONGODB_URI) {
      console.error('[orders] ORDER_STORE=mongo but MONGODB_URI is not set; refusing to accept orders.');
      return nullStore;
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('./store.mongo') as typeof import('./store.mongo')).mongoStore;
  }

  return jsonFileStore;
}
