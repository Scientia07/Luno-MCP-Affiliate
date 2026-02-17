import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { searchProducts } from './tools/search.js';
import { matchBom } from './tools/bom-matcher.js';
import { generateAffiliateLink } from './tools/link-generator.js';
import { listMerchants } from './tools/merchants.js';
import { syncFeeds, getFeedStatus } from './feeds/feed-manager.js';

/**
 * Create and configure the MCP server with all tools and resources.
 */
export function createServer() {
  const server = new McpServer({
    name: 'mcp-affiliate',
    version: '0.1.0',
  });

  // --- Tool: search_products ---
  server.tool(
    'search_products',
    'Search for products across affiliate networks (Awin, Amazon, Tradedoubler, AliExpress). Returns products with prices and affiliate links.',
    {
      query: z.string().describe('Product name or search term (e.g., "ESP32 DevKit", "PLA Filament 1kg")'),
      networks: z.array(z.enum(['awin', 'tradedoubler', 'amazon', 'aliexpress']))
        .optional()
        .describe('Limit search to specific networks. Default: all configured networks.'),
      merchants: z.array(z.string())
        .optional()
        .describe('Limit to specific merchants (e.g., ["Conrad", "Galaxus"]). Default: all.'),
      max_results: z.number().min(1).max(20).default(5)
        .describe('Max results per network (1-20). Default: 5.'),
      marketplace: z.string().default('de')
        .describe('Target marketplace: "de" (Germany/Austria), "ch" (Switzerland). Default: "de".'),
    },
    async (params) => {
      const results = await searchProducts({
        query: params.query,
        networks: params.networks,
        merchants: params.merchants,
        maxResults: params.max_results,
        marketplace: params.marketplace,
      });

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(results, null, 2),
        }],
      };
    },
  );

  // --- Tool: match_bom ---
  server.tool(
    'match_bom',
    'Match a Bill of Materials (list of components/parts) against affiliate product catalogs. Returns best matches with prices and affiliate links for each item. Ideal for project material lists.',
    {
      items: z.array(z.string())
        .describe('List of BOM items (e.g., ["6x STS3215 Servo", "1x ESP32 DevKit", "PLA Filament 1kg"])'),
      networks: z.array(z.enum(['awin', 'tradedoubler', 'amazon', 'aliexpress']))
        .optional()
        .describe('Limit search to specific networks. Default: all configured networks.'),
      max_shops_per_item: z.number().min(1).max(5).default(3)
        .describe('Max shop links per BOM item (1-5). Default: 3.'),
      marketplace: z.string().default('de')
        .describe('Target marketplace. Default: "de".'),
    },
    async (params) => {
      const results = await matchBom({
        items: params.items,
        networks: params.networks,
        maxShopsPerItem: params.max_shops_per_item,
        marketplace: params.marketplace,
      });

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(results, null, 2),
        }],
      };
    },
  );

  // --- Tool: generate_affiliate_link ---
  server.tool(
    'generate_affiliate_link',
    'Convert a regular product URL into an affiliate tracking link. Supports Awin merchants, Amazon, and Tradedoubler.',
    {
      url: z.string().url().describe('The product URL to convert (e.g., "https://www.conrad.de/de/p/...")'),
      network: z.enum(['awin', 'tradedoubler', 'amazon'])
        .optional()
        .describe('Force a specific network. Auto-detected from URL if not provided.'),
    },
    async (params) => {
      const result = await generateAffiliateLink(params.url, params.network);

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(result, null, 2),
        }],
      };
    },
  );

  // --- Tool: list_merchants ---
  server.tool(
    'list_merchants',
    'List all configured affiliate merchants with their networks, commission rates, and feed status.',
    {},
    async () => {
      const merchants = await listMerchants();

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(merchants, null, 2),
        }],
      };
    },
  );

  // --- Tool: sync_feeds ---
  server.tool(
    'sync_feeds',
    'Download and update product feeds from Awin and Tradedoubler. Run this to refresh the local product database.',
    {
      merchants: z.array(z.string())
        .optional()
        .describe('Specific merchants to sync. Default: all configured merchants.'),
      force: z.boolean().default(false)
        .describe('Force re-download even if feeds are fresh. Default: false.'),
    },
    async (params) => {
      const result = await syncFeeds(params.merchants, params.force);

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(result, null, 2),
        }],
      };
    },
  );

  // --- Resource: feed_status ---
  server.resource(
    'feed-status',
    'affiliate://feeds/status',
    async (uri) => ({
      contents: [{
        uri: uri.href,
        mimeType: 'application/json',
        text: JSON.stringify(await getFeedStatus(), null, 2),
      }],
    }),
  );

  return {
    async start() {
      const transport = new StdioServerTransport();
      await server.connect(transport);
      console.error('MCP Affiliate Server running on stdio');
    },
  };
}
