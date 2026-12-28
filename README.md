<p align="center"><img src="deep-data-icon.png" alt="DEEP Data logo" width="96" height="96"></p>

# DEEP Data MCP server

[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.wearedeepworks%2Fdeep--data-0B6E6A)](https://registry.modelcontextprotocol.io/v0/servers/com.wearedeepworks%2Fdeep-data/versions/latest)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/googledeveloper-deepworks/deep-data-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Endpoint](https://img.shields.io/badge/endpoint-data.wearedeepworks.com%2Fmcp-2B6CB0)](https://data.wearedeepworks.com/mcp-server)
[![No API key required](https://img.shields.io/badge/auth-no%20API%20key%20required-success)](https://data.wearedeepworks.com/mcp-server)
[![DEEP Data — Weather, Storms, FX, Commodity & Caribbean Open-Data MCP connector – tool definition quality and endpoint health on Glama](https://glama.ai/mcp/connectors/com.wearedeepworks/deep-data/badges/score.svg)](https://glama.ai/mcp/connectors/com.wearedeepworks/deep-data)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-googledeveloper-deepworks-deep-data-mcp-dd199cdd/badge.svg)](https://www.tensorblock.co/mcp/servers/github-googledeveloper-deepworks-deep-data-mcp-dd199cdd)


**DEEP Data** is a remote [Model Context Protocol](https://modelcontextprotocol.io) server from DEEP Works. It gives AI assistants live, structured, **cited** open data: weather, Atlantic storms and hurricanes, earthquakes, exchange rates, freight corridors, World Bank indicators, Saint Vincent and the Grenadines grocery prices and Gazette search, and global oil and food-commodity market alerts. Every data response carries its source URL, fetch time, licence, and attribution, so agents can quote numbers instead of guessing them.

- **Endpoint:** `https://data.wearedeepworks.com/mcp` (Streamable HTTP)
- **No API key needed.** Anonymous read-only access is free, limited to 30 requests per hour per network. A free key from [data.wearedeepworks.com/signup](https://data.wearedeepworks.com/signup) raises the limit.
- **Read-only.** All six tools are read-only.
- **Setup page:** [data.wearedeepworks.com/mcp-server](https://data.wearedeepworks.com/mcp-server)
- **Server card:** [data.wearedeepworks.com/mcp/server-card](https://data.wearedeepworks.com/mcp/server-card)

This repository contains the public client documentation, the registry metadata (`server.json`), and a tiny zero-dependency stdio bridge. The hosted server itself runs at the endpoint above.

## Instant API Credits & Plans (No Subscription Required)

Need higher throughput than the free anonymous tier (30 req/hr)? Top up one-time API credits or start a monthly plan in one click — **use promo code `NEWYEAR2027` at checkout for 25% off** (valid through January 3, 2027):

| Plan / Pack | Price | Checkout |
| --- | --- | --- |
| **150-call top-up** *(one-time, no subscription)* | **$1.00** | [Buy 150 calls ($1) →](https://buy.stripe.com/9B63cp2t71UtdiXdLd1440o) |
| **500-call pack** *(one-time, no subscription)* | **$3.00** | [Buy 500 calls ($3) →](https://buy.stripe.com/9B628ld7L0Qp7YD22v1440n) |
| **Starter** *(monthly API plan)* | **$9.99/mo** | [Subscribe Starter ($9.99/mo) →](https://buy.stripe.com/6oU00dc3Hcz75Qv4aD1440h) |
| **Pro** *(monthly API plan)* | **$16.00/mo** | [Subscribe Pro ($16/mo) →](https://buy.stripe.com/aFa4gt3xbcz7a6L5eH1440j) |

Full plan comparison and Stripe MPP / x402 pay-per-call details: [data.wearedeepworks.com/pricing](https://data.wearedeepworks.com/pricing).

## Quickstart (no key)

```bash
curl -s https://data.wearedeepworks.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

```bash
curl -s https://data.wearedeepworks.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_global_market_alerts","arguments":{"category":"oil"}}}'
```

## Client setup

### Cursor

Add to `~/.cursor/mcp.json` (or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "deep-data": {
      "url": "https://data.wearedeepworks.com/mcp"
    }
  }
}
```

### VS Code

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "deep-data": {
      "type": "http",
      "url": "https://data.wearedeepworks.com/mcp"
    }
  }
}
```

### Claude Desktop

Easiest: in Claude Desktop or claude.ai, add a **custom connector** with the URL `https://data.wearedeepworks.com/mcp` and no authentication.

For the config file (Settings → Developer → Edit Config), use the stdio bridge in this repo, or `mcp-remote`:

```json
{
  "mcpServers": {
    "deep-data": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://data.wearedeepworks.com/mcp"]
    }
  }
}
```

Or run the bridge straight from this repository:

```json
{
  "mcpServers": {
    "deep-data": {
      "command": "npx",
      "args": ["-y", "github:googledeveloper-deepworks/deep-data-mcp"]
    }
  }
}
```

### ChatGPT / OpenAI

- **ChatGPT:** Settings → Connectors (developer mode) → Create. Paste `https://data.wearedeepworks.com/mcp` and choose no authentication.
- **OpenAI API:** add a remote MCP tool with `server_url` set to `https://data.wearedeepworks.com/mcp`.

### Higher limits with a free key

```json
{
  "mcpServers": {
    "deep-data": {
      "url": "https://data.wearedeepworks.com/mcp",
      "headers": { "Authorization": "Bearer dd_live_YOUR_KEY" }
    }
  }
}
```

For the stdio bridge, set the `DEEP_DATA_API_KEY` environment variable instead.

## Tools

| Tool | What it returns |
| --- | --- |
| `list_feeds` | Every DEEP Data feed with its status, licence, and source URLs. |
| `get_feed_snapshot` | The latest snapshot of one feed by `slug`, with optional filters such as `origin`, `destination_country`, and `mode`. |
| `search` | Keyword search across the feed catalog, or inside one feed snapshot when `slug` is given. |
| `search_svg_gazette` | Search of Saint Vincent and the Grenadines Official Gazettes, SR&Os, and statutory instruments, citing the official PDF. |
| `get_svg_grocery_prices` | SVG grocery and price-control data: Statistical Office CPI average retail prices, 2026 fuel and LPG ceilings, and C.K. Greaves shelf prices (optional `query`). |
| `get_global_market_alerts` | Plain-English oil, food, FX, and freight market alerts from FRED (U.S. EIA), the FAO Food Price Index, and the World Bank Pink Sheet (optional `category`). |

## Example prompts

1. **Global oil and food alerts:** "Using DEEP Data, what are the latest global oil and food-commodity market alerts? List each alert with its severity, change, and source."
2. **SVG grocery prices:** "What are the current SVG grocery prices and fuel price ceilings? Show the Statistical Office average price for rice and flour and any C.K. Greaves shelf prices for rice."
3. **Atlantic hurricane and storm status:** "Are there any active Atlantic hurricanes or tropical storms right now? Give names, categories, and positions, and cite the source."
4. **Caribbean FX and World Bank:** "What are the latest Caribbean exchange rates and World Bank GDP figures for OECS countries in DEEP Data? Include the ECCB USD peg check."

## Rate limits

| Access | Limit |
| --- | --- |
| Anonymous (no `Authorization` header) | 30 requests per hour per network. Over the limit, the server returns HTTP 429 with a link to signup. |
| Free API key | Plan quota of the free key. See [pricing](https://data.wearedeepworks.com/pricing). |
| Paid plans | Higher quotas. See [pricing](https://data.wearedeepworks.com/pricing). |

## Stdio bridge

`bin/deep-data-mcp.js` is a zero-dependency Node.js (>= 18) bridge for clients that only launch local stdio servers. It forwards newline-delimited JSON-RPC from stdin to the remote endpoint and writes responses to stdout. It handles both JSON and `text/event-stream` responses.

```bash
npx -y github:googledeveloper-deepworks/deep-data-mcp
# optional, for higher limits:
DEEP_DATA_API_KEY=dd_live_YOUR_KEY npx -y github:googledeveloper-deepworks/deep-data-mcp
```

## Links

- DEEP Data: [https://data.wearedeepworks.com](https://data.wearedeepworks.com)
- MCP setup page: [https://data.wearedeepworks.com/mcp-server](https://data.wearedeepworks.com/mcp-server)
- API docs: [https://data.wearedeepworks.com/docs](https://data.wearedeepworks.com/docs)
- llms.txt: [https://data.wearedeepworks.com/llms.txt](https://data.wearedeepworks.com/llms.txt)
- Glama connector listing: [https://glama.ai/mcp/connectors/com.wearedeepworks/deep-data](https://glama.ai/mcp/connectors/com.wearedeepworks/deep-data)

Data is informational only and is not financial, legal, or safety advice. DEEP Data is a DEEP Works product.

## License

[MIT](LICENSE) © DEEP Works VC, LLC
