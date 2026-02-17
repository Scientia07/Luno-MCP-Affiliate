/**
 * Shared types for the MCP Affiliate Server
 */

/** A product found in a shop's catalog */
export interface Product {
  id: string;
  name: string;
  brand: string;
  price: string;
  currency: string;
  imageUrl?: string;
  deepLink: string;
  category?: string;
  ean?: string;
  description?: string;
  merchant: MerchantInfo;
}

/** Information about the merchant/shop */
export interface MerchantInfo {
  name: string;
  network: AffiliateNetwork;
  merchantId: string;
  commission?: string;
}

/** Supported affiliate networks */
export type AffiliateNetwork =
  | 'awin'
  | 'tradedoubler'
  | 'amazon'
  | 'aliexpress'
  | 'impact'
  | 'skimlinks'
  | 'direct';

/** A single shop link for a material item */
export interface ShopLink {
  shopName: string;
  url: string;
  price?: string;
  isAffiliate: boolean;
  network: AffiliateNetwork;
}

/** A material/component from a Bill of Materials */
export interface BomItem {
  name: string;
  description?: string;
  quantity?: number;
  required: boolean;
  shops: ShopLink[];
}

/** Search parameters for product lookup */
export interface ProductSearchParams {
  query: string;
  /** Limit to specific networks */
  networks?: AffiliateNetwork[];
  /** Limit to specific merchants by name */
  merchants?: string[];
  /** Max results per network */
  maxResults?: number;
  /** Target marketplace (e.g., 'de', 'ch') */
  marketplace?: string;
}

/** Result of a BOM matching operation */
export interface BomMatchResult {
  originalItem: string;
  normalizedQuery: string;
  matches: BomItem;
  confidence: number;
}

/** Product feed metadata */
export interface FeedInfo {
  merchantId: string;
  merchantName: string;
  network: AffiliateNetwork;
  lastUpdated: string;
  productCount: number;
  feedUrl: string;
}

/** Configuration for a supported merchant */
export interface MerchantConfig {
  name: string;
  network: AffiliateNetwork;
  merchantId: string;
  feedId?: string;
  commission: string;
  enabled: boolean;
}
