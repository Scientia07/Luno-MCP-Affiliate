import type { Product, AffiliateNetwork } from '../types/index.js';

/**
 * Local product database backed by SQLite (better-sqlite3).
 *
 * Schema:
 *   products (
 *     id TEXT PRIMARY KEY,
 *     name TEXT NOT NULL,
 *     brand TEXT,
 *     price TEXT,
 *     currency TEXT DEFAULT 'EUR',
 *     image_url TEXT,
 *     deep_link TEXT NOT NULL,
 *     category TEXT,
 *     ean TEXT,
 *     description TEXT,
 *     merchant_name TEXT NOT NULL,
 *     merchant_id TEXT NOT NULL,
 *     network TEXT NOT NULL,
 *     updated_at TEXT DEFAULT CURRENT_TIMESTAMP
 *   )
 *
 * Indexes:
 *   - idx_products_name ON products(name)
 *   - idx_products_ean ON products(ean)
 *   - idx_products_brand ON products(brand)
 *   - idx_products_merchant ON products(merchant_id)
 *
 * Fuzzy search uses Fuse.js for in-memory matching after
 * filtering by merchant/network in SQLite.
 */

let dbInstance: ProductDb | null = null;

export function getProductDb(): ProductDb {
  if (!dbInstance) {
    dbInstance = new ProductDb();
  }
  return dbInstance;
}

class ProductDb {
  /**
   * Search products by query string with optional merchant/network filters.
   * Uses fuzzy matching via Fuse.js on the name and brand fields.
   */
  async search(
    query: string,
    network?: AffiliateNetwork,
    merchants?: string[],
    maxResults: number = 5,
  ): Promise<Product[]> {
    // TODO: Implement SQLite query + Fuse.js fuzzy matching
    //
    // Strategy:
    // 1. Query SQLite with network/merchant filters
    //    SELECT * FROM products WHERE network = ? AND merchant_name IN (?)
    // 2. Load results into Fuse.js instance
    //    new Fuse(products, { keys: ['name', 'brand', 'description'], threshold: 0.4 })
    // 3. Search with query string
    // 4. Return top N results

    return [];
  }

  /**
   * Upsert products from a feed download.
   * Uses SQLite's INSERT OR REPLACE for idempotent updates.
   */
  async upsertProducts(products: Product[]): Promise<number> {
    // TODO: Implement batch upsert
    return 0;
  }

  /**
   * Initialize the database schema (run on first start).
   */
  async initialize(): Promise<void> {
    // TODO: Create tables and indexes if they don't exist
  }
}
