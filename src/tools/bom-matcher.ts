import type { BomMatchResult, AffiliateNetwork, ShopLink } from '../types/index.js';
import { searchProducts } from './search.js';

interface BomMatchParams {
  items: string[];
  networks?: AffiliateNetwork[];
  maxShopsPerItem: number;
  marketplace: string;
}

/**
 * Match a Bill of Materials against product catalogs.
 *
 * Pipeline:
 * 1. Normalize item names (strip quantities, clean up)
 * 2. Search each item across all configured networks
 * 3. Rank matches by relevance, price, commission rate
 * 4. Return top N shop links per item
 *
 * Output format matches the Astro `materials[]` frontmatter schema:
 * {
 *   name: "ESP32 DevKit",
 *   quantity: 1,
 *   required: true,
 *   shops: [
 *     { shopName: "Conrad", url: "https://...", price: "CHF 12.90", isAffiliate: true },
 *     { shopName: "Amazon.de", url: "https://...", price: "EUR 11.99", isAffiliate: true },
 *   ]
 * }
 */
export async function matchBom(params: BomMatchParams): Promise<BomMatchResult[]> {
  const results: BomMatchResult[] = [];

  for (const item of params.items) {
    const { name, quantity } = parseItemString(item);

    const products = await searchProducts({
      query: name,
      networks: params.networks,
      maxResults: params.maxShopsPerItem * 2, // Fetch extra for ranking
      marketplace: params.marketplace,
    });

    // Deduplicate by merchant and pick best per shop
    const shopLinks: ShopLink[] = [];
    const seenMerchants = new Set<string>();

    for (const product of products) {
      if (seenMerchants.has(product.merchant.name)) continue;
      seenMerchants.add(product.merchant.name);

      shopLinks.push({
        shopName: product.merchant.name,
        url: product.deepLink,
        price: `${product.currency} ${product.price}`,
        isAffiliate: true,
        network: product.merchant.network,
      });

      if (shopLinks.length >= params.maxShopsPerItem) break;
    }

    results.push({
      originalItem: item,
      normalizedQuery: name,
      matches: {
        name,
        quantity,
        required: true,
        shops: shopLinks,
      },
      confidence: shopLinks.length > 0 ? 0.8 : 0,
    });
  }

  return results;
}

/**
 * Parse a BOM item string like "6x STS3215 Servo" into name and quantity.
 */
function parseItemString(item: string): { name: string; quantity: number } {
  const match = item.match(/^(\d+)x?\s+(.+)$/i);
  if (match) {
    return {
      quantity: parseInt(match[1], 10),
      name: match[2].trim(),
    };
  }
  return { name: item.trim(), quantity: 1 };
}
