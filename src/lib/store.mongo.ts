import { MongoClient, type Collection, type Db } from 'mongodb';

import type { Order, OrderStatus } from './order-types';
import type { OrderStore } from './store';

/**
 * MongoDB driver for `OrderStore`.
 *
 * Works on serverless too: the client is cached on globalThis so a warm
 * invocation reuses the connection pool instead of opening a new one, and the
 * unique indexes make duplicate references and replayed idempotency keys a
 * database-level guarantee rather than an application-level hope.
 *
 * Configure with MONGODB_URI (and optionally MONGODB_DB). The URI holds a
 * password, so it belongs in .env.local or the host's secret store — never in
 * source and never in a committed file.
 */

const DEFAULT_DB = 'creative_design_networks';
const COLLECTION = 'orders';

interface Cache {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
  indexed: boolean;
}

const globalForMongo = globalThis as unknown as { __cdnMongo?: Cache };
const cache: Cache = globalForMongo.__cdnMongo ?? { client: null, promise: null, indexed: false };
globalForMongo.__cdnMongo = cache;

async function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  if (cache.client) return cache.client;

  if (!cache.promise) {
    cache.promise = new MongoClient(uri, {
      // Fail fast rather than hanging a request behind a dead network.
      serverSelectionTimeoutMS: 8000,
      retryWrites: true,
      appName: 'creative-design-networks',
    }).connect();
  }

  cache.client = await cache.promise;
  return cache.client;
}

async function orders(): Promise<Collection<Order>> {
  const client = await connect();
  const db: Db = client.db(process.env.MONGODB_DB || DEFAULT_DB);
  const collection = db.collection<Order>(COLLECTION);

  if (!cache.indexed) {
    await collection.createIndexes([
      { key: { reference: 1 }, name: 'reference_unique', unique: true },
      {
        key: { idempotencyKey: 1 },
        name: 'idempotency_unique',
        unique: true,
        // Only index documents that actually carry a key.
        partialFilterExpression: { idempotencyKey: { $type: 'string' } },
      },
      { key: { submittedAt: -1 }, name: 'submitted_desc' },
    ]);
    cache.indexed = true;
  }

  return collection;
}

/** Mongo adds _id; the rest of the app never sees it. */
function strip(document: (Order & { _id?: unknown }) | null): Order | null {
  if (!document) return null;
  const { _id, ...order } = document;
  void _id;
  return order as Order;
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;
}

export const mongoStore: OrderStore = {
  name: `mongodb (${process.env.MONGODB_DB || DEFAULT_DB}.${COLLECTION})`,

  async create(order) {
    const collection = await orders();
    try {
      await collection.insertOne({ ...order });
      return true;
    } catch (error) {
      if (isDuplicateKey(error)) return false;
      throw error;
    }
  },

  async findByIdempotencyKey(key) {
    if (!key) return null;
    const collection = await orders();
    return strip(await collection.findOne({ idempotencyKey: key }));
  },

  async get(reference) {
    const collection = await orders();
    return strip(await collection.findOne({ reference }));
  },

  async list() {
    const collection = await orders();
    const found = await collection.find({}).sort({ submittedAt: -1 }).limit(500).toArray();
    return found.map((document) => strip(document) as Order);
  },

  async setStatus(reference: string, status: OrderStatus) {
    const collection = await orders();
    const updated = await collection.findOneAndUpdate(
      { reference },
      { $set: { status, updatedAt: new Date().toISOString() } },
      { returnDocument: 'after' },
    );
    return strip(updated as (Order & { _id?: unknown }) | null);
  },
};
