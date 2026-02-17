import type { Product } from '../types/index.js';

/**
 * Search Tradedoubler product catalog (Galaxus/Digitec).
 *
 * Auth: Token-based (40-char SHA-1 hex string from Settings > Manage Tokens)
 *
 * Endpoints:
 * - Search: GET http://api.tradedoubler.com/1.0/products?token={TOKEN}&q={query}
 *   - Returns XML, JSON, or CSV (append .xml/.json to URL)
 *   - Max 1,000 products per search request
 * - Unlimited feed: GET http://api.tradedoubler.com/1.0/productsUnlimited.json;fid={feedId}?token={TOKEN}
 *   - Full raw feed for a merchant
 *   - Rate limit: 3 downloads per 24h per feed version
 *
 * Galaxus/Digitec:
 * - Galaxus.de Programme ID: 302027
 * - Galaxus.be Programme ID: 339729
 * - Contact: affiliate@galaxus.de / affiliate@galaxus.ch
 */
export async function searchTradedoubler(
  query: string,
  maxResults?: number,
): Promise<Product[]> {
  const token = process.env.TRADEDOUBLER_TOKEN;
  const feedId = process.env.TRADEDOUBLER_FEED_ID;

  if (!token) {
    return [];
  }

  // TODO: Implement Tradedoubler Products Search API
  // GET http://api.tradedoubler.com/1.0/products.json
  //   ?token={token}
  //   &q={query}
  //   &fid={feedId}           (optional: limit to specific feed/merchant)
  //   &pageSize={maxResults}
  //
  // Response includes: name, price, productUrl (deep link), imageUrl, brand

  return [];
}

/**
 * Download full Tradedoubler product feed for a merchant.
 * Uses the Unlimited Service for raw data access.
 *
 * Rate limit: 3 downloads per 24h per feed version.
 * HTTP 429 when exceeded.
 */
export async function downloadTradedoublerFeed(
  feedId: string,
): Promise<{ productCount: number }> {
  const token = process.env.TRADEDOUBLER_TOKEN;

  if (!token) {
    throw new Error('TRADEDOUBLER_TOKEN must be set in environment');
  }

  // TODO: Implement Unlimited Service download
  // GET http://api.tradedoubler.com/1.0/productsUnlimited.json;fid={feedId}?token={token}

  throw new Error('Not implemented yet');
}
