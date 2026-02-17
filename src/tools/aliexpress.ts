import type { Product } from '../types/index.js';

/**
 * Search AliExpress Affiliate API.
 *
 * Portal: portals.aliexpress.com
 * Open Platform: openservice.aliexpress.com
 *
 * Auth: App Key + App Secret (from Open Platform developer account)
 *
 * Key operations:
 * - listPromotionProduct: search promoted products
 * - getPromotionProductDetail: product details
 * - getPromotionLinks: convert URLs to affiliate links
 *
 * Rate limit: 5,000 req/day
 *
 * Python alternative: pip install python-aliexpress-api
 *
 * Note: Lower priority for CH market due to long shipping times
 * and customs duties on orders above CHF 65.
 */
export async function searchAliExpress(
  query: string,
  maxResults?: number,
): Promise<Product[]> {
  const appKey = process.env.ALIEXPRESS_APP_KEY;
  const appSecret = process.env.ALIEXPRESS_APP_SECRET;

  if (!appKey || !appSecret) {
    return [];
  }

  // TODO: Implement AliExpress Affiliate Product Search
  // POST https://api-sg.aliexpress.com/sync
  // Method: aliexpress.affiliate.product.query
  // Body: {
  //   keywords: query,
  //   max_sale_price: ...,
  //   page_size: maxResults ?? 5,
  //   target_currency: "EUR",
  //   ship_to_country: "CH"
  // }

  return [];
}
