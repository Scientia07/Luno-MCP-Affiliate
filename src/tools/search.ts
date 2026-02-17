import type { Product, ProductSearchParams } from '../types/index.js';
import { searchAwinFeeds } from './awin.js';
import { searchAmazon } from './amazon.js';
import { searchTradedoubler } from './tradedoubler.js';
import { searchAliExpress } from './aliexpress.js';

/**
 * Search for products across all configured affiliate networks.
 * Aggregates results from Awin product feeds, Amazon Creators API,
 * Tradedoubler, and AliExpress.
 */
export async function searchProducts(params: ProductSearchParams): Promise<Product[]> {
  const networks = params.networks ?? ['awin', 'tradedoubler', 'amazon', 'aliexpress'];
  const results: Product[] = [];

  const searches = networks.map(async (network) => {
    switch (network) {
      case 'awin':
        return searchAwinFeeds(params.query, params.merchants, params.maxResults);
      case 'amazon':
        return searchAmazon(params.query, params.marketplace, params.maxResults);
      case 'tradedoubler':
        return searchTradedoubler(params.query, params.maxResults);
      case 'aliexpress':
        return searchAliExpress(params.query, params.maxResults);
      default:
        return [];
    }
  });

  const searchResults = await Promise.allSettled(searches);

  for (const result of searchResults) {
    if (result.status === 'fulfilled') {
      results.push(...result.value);
    }
    // Log but don't fail on individual network errors
  }

  return results;
}
