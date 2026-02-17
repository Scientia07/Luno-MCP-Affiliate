import type { MerchantConfig } from '../types/index.js';
import { getFeedStatus } from '../feeds/feed-manager.js';

/** All supported merchants with their configuration */
const MERCHANTS: MerchantConfig[] = [
  {
    name: 'Conrad Electronic DE',
    network: 'awin',
    merchantId: '11354',
    commission: '4-6%',
    enabled: !!process.env.AWIN_API_KEY,
  },
  {
    name: 'Conrad Electronic Intl.',
    network: 'awin',
    merchantId: '5769',
    commission: '4-6%',
    enabled: !!process.env.AWIN_API_KEY,
  },
  {
    name: 'Reichelt Elektronik',
    network: 'awin',
    merchantId: '14954',
    commission: '5%',
    enabled: !!process.env.AWIN_API_KEY,
  },
  {
    name: '3DJake DE',
    network: 'awin',
    merchantId: '21761',
    commission: '5%',
    enabled: !!process.env.AWIN_API_KEY,
  },
  {
    name: 'Bambu Lab',
    network: 'awin',
    merchantId: '46345',
    commission: '5%',
    enabled: !!process.env.AWIN_API_KEY,
  },
  {
    name: 'Galaxus/Digitec',
    network: 'tradedoubler',
    merchantId: '302027',
    feedId: process.env.TRADEDOUBLER_FEED_ID,
    commission: '~3%',
    enabled: !!process.env.TRADEDOUBLER_TOKEN,
  },
  {
    name: 'Amazon.de',
    network: 'amazon',
    merchantId: 'amazon-de',
    commission: '1-7% (category-dependent)',
    enabled: !!process.env.AMAZON_PARTNER_TAG,
  },
  {
    name: 'AliExpress',
    network: 'aliexpress',
    merchantId: 'aliexpress',
    commission: '3-8%',
    enabled: !!process.env.ALIEXPRESS_APP_KEY,
  },
];

/**
 * List all configured merchants with their status.
 */
export async function listMerchants(): Promise<Array<MerchantConfig & { feedStatus?: string }>> {
  const feedStatus = await getFeedStatus();

  return MERCHANTS.map((merchant) => ({
    ...merchant,
    feedStatus: feedStatus[merchant.merchantId]?.lastSync ?? 'never',
  }));
}

/** Get merchant config by ID */
export function getMerchant(merchantId: string): MerchantConfig | undefined {
  return MERCHANTS.find((m) => m.merchantId === merchantId);
}
