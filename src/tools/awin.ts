import type { Product } from '../types/index.js';
import { getProductDb } from '../feeds/product-db.js';

/**
 * Search Awin product feeds stored in the local database.
 *
 * Awin merchants available:
 * - Conrad Electronic DE (#11354) — 4-6% commission
 * - Conrad Electronic Intl. (#5769) — 4-6% commission
 * - Reichelt Elektronik DE (#14954) — 5% commission
 * - 3DJake (#21761 DE, #21809 UK) — 5% commission
 * - Bambu Lab (#46345) — 5% commission
 *
 * Feed data must be synced first via `sync_feeds` tool.
 * Feeds are CSV/XML with fields: product_id, product_name, price,
 * deep_link, image_url, brand_name, category, description, EAN/GTIN.
 *
 * API rate limits: 20 req/min general, 5 req/min feeds.
 * Batch link generation: up to 100 links per request.
 */
export async function searchAwinFeeds(
  query: string,
  merchants?: string[],
  maxResults?: number,
): Promise<Product[]> {
  const db = getProductDb();
  return db.search(query, 'awin', merchants, maxResults ?? 5);
}

/**
 * Generate an Awin affiliate tracking link from a merchant URL.
 * Uses the Awin Link Builder API (POST).
 *
 * Supports batch generation of up to 100 links per request.
 */
export async function generateAwinLink(
  destinationUrl: string,
  advertiserId: string,
): Promise<string> {
  const apiKey = process.env.AWIN_API_KEY;
  const publisherId = process.env.AWIN_PUBLISHER_ID;

  if (!apiKey || !publisherId) {
    throw new Error('AWIN_API_KEY and AWIN_PUBLISHER_ID must be set in environment');
  }

  // TODO: Implement Awin Link Builder API call
  // POST https://api.awin.com/publishers/{publisherId}/linkbuilder
  // Headers: Authorization: Bearer {apiKey}
  // Body: { url: destinationUrl, advertiserId }
  // Returns: { trackingLink: "https://www.awin1.com/cread.php?..." }

  throw new Error('Not implemented yet — run `sync_feeds` first to use local deep_links from product feeds');
}

/**
 * Download product feed for a specific Awin merchant.
 * Feeds are CSV with standardized columns.
 *
 * Rate limit: max 5 requests/minute, no concurrent requests to same feed.
 * Feed list endpoint: https://productdata.awin.com/datafeed/list/apikey/{KEY}
 */
export async function downloadAwinFeed(
  merchantId: string,
): Promise<{ productCount: number; lastUpdated: string }> {
  const apiKey = process.env.AWIN_API_KEY;

  if (!apiKey) {
    throw new Error('AWIN_API_KEY must be set in environment');
  }

  // TODO: Implement feed download
  // 1. GET https://productdata.awin.com/datafeed/list/apikey/{KEY}
  //    → Returns list of feeds with last-update timestamps
  // 2. Download changed feeds only
  // 3. Parse CSV → insert into local SQLite DB

  throw new Error('Not implemented yet');
}
