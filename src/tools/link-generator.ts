import type { AffiliateNetwork, ShopLink } from '../types/index.js';
import { generateAwinLink } from './awin.js';

/** Known URL patterns for auto-detecting affiliate network */
const NETWORK_PATTERNS: Array<{ pattern: RegExp; network: AffiliateNetwork; merchantId?: string }> = [
  { pattern: /conrad\.(de|ch|com)/, network: 'awin', merchantId: '11354' },
  { pattern: /reichelt\.(de|com)/, network: 'awin', merchantId: '14954' },
  { pattern: /3djake\.(de|com|ch)/, network: 'awin', merchantId: '21761' },
  { pattern: /bambulab\.com/, network: 'awin', merchantId: '46345' },
  { pattern: /galaxus\.(de|ch)/, network: 'tradedoubler' },
  { pattern: /digitec\.ch/, network: 'tradedoubler' },
  { pattern: /amazon\.(de|com|co\.uk)/, network: 'amazon' },
  { pattern: /aliexpress\.com/, network: 'aliexpress' },
];

/**
 * Convert a product URL into an affiliate tracking link.
 *
 * Auto-detects the network from the URL domain, or uses the
 * explicitly provided network parameter.
 *
 * Supported:
 * - Awin merchants (Conrad, Reichelt, 3DJake, Bambu Lab)
 * - Amazon (appends partner tag)
 * - Tradedoubler (Galaxus/Digitec)
 *
 * All generated links include rel="sponsored noopener" recommendation.
 */
export async function generateAffiliateLink(
  url: string,
  network?: AffiliateNetwork,
): Promise<ShopLink> {
  const detected = network ? { network, merchantId: undefined } : detectNetwork(url);

  if (!detected) {
    return {
      shopName: extractDomain(url),
      url,
      isAffiliate: false,
      network: 'direct',
    };
  }

  switch (detected.network) {
    case 'awin': {
      if (!detected.merchantId) {
        throw new Error(`Cannot generate Awin link: unknown merchant for URL ${url}`);
      }
      const affiliateUrl = await generateAwinLink(url, detected.merchantId);
      return {
        shopName: extractShopName(url),
        url: affiliateUrl,
        isAffiliate: true,
        network: 'awin',
      };
    }

    case 'amazon': {
      const partnerTag = process.env.AMAZON_PARTNER_TAG;
      if (!partnerTag) {
        return { shopName: 'Amazon.de', url, isAffiliate: false, network: 'amazon' };
      }
      const amazonUrl = appendAmazonTag(url, partnerTag);
      return {
        shopName: 'Amazon.de',
        url: amazonUrl,
        isAffiliate: true,
        network: 'amazon',
      };
    }

    case 'tradedoubler': {
      // TODO: Implement Tradedoubler link generation
      return {
        shopName: extractShopName(url),
        url,
        isAffiliate: false,
        network: 'tradedoubler',
      };
    }

    default:
      return {
        shopName: extractDomain(url),
        url,
        isAffiliate: false,
        network: 'direct',
      };
  }
}

function detectNetwork(url: string): { network: AffiliateNetwork; merchantId?: string } | null {
  for (const { pattern, network, merchantId } of NETWORK_PATTERNS) {
    if (pattern.test(url)) {
      return { network, merchantId };
    }
  }
  return null;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function extractShopName(url: string): string {
  const domain = extractDomain(url);
  const names: Record<string, string> = {
    'conrad.de': 'Conrad',
    'conrad.ch': 'Conrad',
    'reichelt.de': 'Reichelt',
    '3djake.de': '3DJake',
    '3djake.ch': '3DJake',
    'bambulab.com': 'Bambu Lab',
    'galaxus.de': 'Galaxus',
    'galaxus.ch': 'Galaxus',
    'digitec.ch': 'Digitec',
    'amazon.de': 'Amazon.de',
  };
  return names[domain] ?? domain;
}

/** Append Amazon partner tag to URL */
function appendAmazonTag(url: string, tag: string): string {
  const parsed = new URL(url);
  parsed.searchParams.set('tag', tag);
  return parsed.toString();
}
