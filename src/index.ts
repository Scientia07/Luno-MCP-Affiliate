#!/usr/bin/env node

/**
 * MCP Affiliate Server
 *
 * An MCP server that enables AI assistants to search products across
 * multiple affiliate networks and generate monetized links.
 *
 * Supported networks:
 * - Awin (Conrad, Reichelt, 3DJake, Bambu Lab)
 * - Amazon Creators API (Amazon.de)
 * - Tradedoubler (Galaxus/Digitec)
 * - AliExpress
 *
 * Usage with Claude Code:
 *   Add to ~/.claude/mcp.json:
 *   {
 *     "mcpServers": {
 *       "affiliate": {
 *         "command": "node",
 *         "args": ["/path/to/Luno-MCP-Affiliate/dist/index.js"],
 *         "env": {
 *           "AWIN_API_KEY": "...",
 *           "AMAZON_ACCESS_KEY": "..."
 *         }
 *       }
 *     }
 *   }
 */

import { createServer } from './server.js';

async function main() {
  const server = createServer();
  await server.start();
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
