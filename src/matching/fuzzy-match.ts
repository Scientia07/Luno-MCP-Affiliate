/**
 * Fuzzy matching utilities for BOM-to-product matching.
 *
 * Strategy:
 * 1. Exact EAN/GTIN match (highest confidence)
 * 2. Brand + model number match
 * 3. Fuzzy text match on product name (Fuse.js, threshold 0.4)
 * 4. Category + keyword match (lowest confidence)
 *
 * Uses Fuse.js for client-side fuzzy search.
 * For production scale, consider migrating to SQLite FTS5.
 */

import Fuse, { type IFuseOptions } from 'fuse.js';
import type { Product } from '../types/index.js';

const DEFAULT_FUSE_OPTIONS: IFuseOptions<Product> = {
  keys: [
    { name: 'name', weight: 0.4 },
    { name: 'brand', weight: 0.3 },
    { name: 'description', weight: 0.2 },
    { name: 'ean', weight: 0.1 },
  ],
  threshold: 0.4,
  includeScore: true,
  minMatchCharLength: 3,
};

/**
 * Fuzzy search products against a query.
 * Returns matches sorted by relevance (best first).
 */
export function fuzzySearchProducts(
  products: Product[],
  query: string,
  maxResults: number = 5,
): Array<{ item: Product; score: number }> {
  const fuse = new Fuse(products, DEFAULT_FUSE_OPTIONS);
  const results = fuse.search(query, { limit: maxResults });

  return results.map((r) => ({
    item: r.item,
    score: 1 - (r.score ?? 0), // Convert Fuse score (0=perfect) to confidence (1=perfect)
  }));
}

/**
 * Normalize a BOM item name for better matching.
 * Strips quantities, units, and common filler words.
 */
export function normalizeItemName(item: string): string {
  return item
    .replace(/^\d+x?\s+/i, '')           // Strip leading quantity "6x "
    .replace(/\s*\(.*?\)\s*/g, ' ')       // Strip parenthetical notes
    .replace(/\b(ca|approx|about|circa)\b\.?\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}
