/**
 * Feed Manager — orchestrates downloading and syncing product feeds
 * from Awin and Tradedoubler into the local SQLite database.
 *
 * Feed sync strategy:
 * 1. Check feed list for last-update timestamps
 * 2. Only download feeds that have changed since last sync
 * 3. Parse CSV/XML into normalized product records
 * 4. Upsert into SQLite database
 * 5. Rebuild fuzzy search index
 */

interface FeedSyncResult {
  merchant: string;
  status: 'synced' | 'skipped' | 'error';
  productCount?: number;
  error?: string;
}

interface FeedStatusMap {
  [merchantId: string]: {
    lastSync: string;
    productCount: number;
    feedUrl: string;
  };
}

/**
 * Sync product feeds for specified merchants (or all if none specified).
 */
export async function syncFeeds(
  merchants?: string[],
  force?: boolean,
): Promise<FeedSyncResult[]> {
  // TODO: Implement feed sync pipeline
  // 1. For Awin merchants:
  //    GET https://productdata.awin.com/datafeed/list/apikey/{KEY}
  //    → Check lastUpdated vs our last sync
  //    → Download changed feeds (CSV)
  //    → Parse with csv-parse
  //    → Upsert into SQLite via product-db.ts
  //
  // 2. For Tradedoubler merchants:
  //    GET http://api.tradedoubler.com/1.0/productsUnlimited.json;fid={feedId}?token={TOKEN}
  //    → Parse JSON response
  //    → Upsert into SQLite
  //
  // Rate limits to respect:
  //   Awin feeds: max 5 req/min, no concurrent to same feed
  //   Tradedoubler: max 3 downloads per 24h per feed version

  return [{
    merchant: 'all',
    status: 'error',
    error: 'Feed sync not implemented yet. Configure API keys in .env and implement the download logic.',
  }];
}

/**
 * Get sync status for all configured feeds.
 */
export async function getFeedStatus(): Promise<FeedStatusMap> {
  // TODO: Read from SQLite metadata table
  return {};
}
