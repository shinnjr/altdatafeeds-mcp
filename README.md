# `@altdatafeeds/mcp`

**Feed your AI data ChatGPT doesn't have.** Plug **96 live Niche Data Stores**, **877 verified feeds**, and **2.34B+ SHA-256 verified public records** straight into Claude, ChatGPT, Cursor, or Windsurf - hosted Streamable HTTP MCP (`16` strictly read-only tools) + one-command npm stdio MCP (`17` MCP tools).

[![AltDataFeeds MCP server](https://glama.ai/mcp/servers/@shinnjr/altdatafeeds-mcp/badge)](https://glama.ai/mcp/servers/@shinnjr/altdatafeeds-mcp)
[![Glama MCP Score](https://glama.ai/mcp/servers/shinnjr/altdatafeeds-mcp/badges/score.svg)](https://glama.ai/mcp/servers/shinnjr/altdatafeeds-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-io.github.shinnjr%2Faltdatafeeds-black.svg)](https://registry.modelcontextprotocol.io/v0/servers?search=altdatafeeds)
[![npm version](https://img.shields.io/npm/v/%40altdatafeeds%2Fmcp.svg)](https://www.npmjs.com/package/@altdatafeeds/mcp)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org)

### Try on Glama

Before installing, you can explore the live listing at [glama.ai/mcp/servers/@shinnjr/altdatafeeds-mcp](https://glama.ai/mcp/servers/@shinnjr/altdatafeeds-mcp) to:

- browse the server's tools and inspect its live Glama quality score
- test AltDataFeeds online directly in your browser using [MCP Inspector](https://glama.ai/mcp/inspector)

---

Official Model Context Protocol (MCP) server for [AltDataFeeds](https://altdatafeeds.com) - giving Claude, ChatGPT, Cursor, Windsurf, and autonomous AI agents deterministic, cited, point-in-time access to **2.34B+ verified public, regulatory, civic, geospatial, sports, and commercial records** across **96 Niche Stores, 8 Departments, and 877 verified feeds** (OFAC, SEC, FMCSA, FDA, EPA, NOAA, municipal civic veins, and 5-year historical archives).

Default AI models give everyone the exact same answers from the same static training cutoffs. AltDataFeeds connects live, verified data stores straight into your agent in **15 seconds - starting with a free `$0` 25-credit Sandbox (no credit card required)**:

- **Zero-Install Hosted Remote MCP (Recommended)** - connect directly to `https://altdatafeeds.com/mcp` (Streamable HTTP) with **OAuth 2.1 + PKCE (`S256`)** and Dynamic Client Registration
- **16 Strictly Read-Only Hosted Tools** - every remote tool declares `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and a human-readable `title`
- **SHA-256 Cryptographic Query Receipts** - every response includes a verifiable `shinn_pit_receipt_v1` provenance receipt with source lineage, row counts, and timestamps
- **Flexible Agent Payments** - free `$0` 25-credit sandbox, self-serve monthly plans, **x402 Base Mainnet (`eip155:8453` USDC)** pay-per-call discovery, and **Prepaid Agent Wallets** (`$25 / $100 / $500`, zero subscription required)
- **One-Command Public npm stdio MCP** - run locally via `npx -y @altdatafeeds/mcp` (live on [npmjs.com](https://www.npmjs.com/package/@altdatafeeds/mcp), pure Node.js `>= 20`, zero dependencies, 17 MCP tools including local sandbox-key & status helpers)

---

## OAuth 2.1 + PKCE, x402 Pay-Per-Call & Cryptographic Receipts

### OAuth 2.1 + PKCE (`S256`) & Dynamic Client Registration
Hosted MCP clients (Claude Connectors, ChatGPT Apps, Cursor, MCP Inspector) discover authentication automatically via RFC 8414 & RFC 9728 metadata:

- **Authorization Server Metadata:** <https://altdatafeeds.com/.well-known/oauth-authorization-server>
- **Protected Resource Metadata:** <https://altdatafeeds.com/.well-known/oauth-protected-resource>
- **Dynamic Client Registration:** `POST https://altdatafeeds.com/oauth/register`
- **PKCE:** `S256` required (`authorization_code` + `refresh_token`, scopes `mcp:read`, `datasets:read`, `sandbox`)

Free discovery and preview tools work immediately without an API key; invalid Bearer tokens return HTTP `401` with a compliant RFC 9728 `WWW-Authenticate` challenge.

### x402 Base Mainnet Pay-Per-Call & Prepaid Agent Wallets
For autonomous agents that need data without monthly subscriptions:

- **x402 Discovery Manifest:** <https://altdatafeeds.com/.well-known/x402.json> (x402 v2 · Base Mainnet `eip155:8453` USDC rate schedule from `$0.002` catalog lookups to `$0.05` bulk slices)
- **Prepaid Agent Wallets (No Subscription):** <https://altdatafeeds.com/pricing#agent-wallets> - instant `adf_payg_...` keys with `$25` (1,250 calls), `$100` (5,500 calls), or `$500` (30,000 calls) packs and optional auto-reload

### SHA-256 Cryptographic Query Receipts (`shinn_pit_receipt_v1`)
Every live MCP query returns a deterministic **SHA-256 Cryptographic Query Receipt** (`provenance_receipt`) stamping the exact query parameters, dataset slug, UTC observation timestamp, row count, and SHA-256 content hash so downstream analysts, compliance teams, and agents can independently audit every cited fact.

---

## 15-Second Free Sandbox Quickstart (`$0`, No Credit Card)

### Option A - Zero-Install Remote Streamable HTTP MCP (Recommended)

Point Claude, ChatGPT, Cursor, or Windsurf straight at:

```text
https://altdatafeeds.com/mcp
```

In Claude Code:

```bash
claude mcp add --transport http altdatafeeds https://altdatafeeds.com/mcp
```

### Option B - One-Command Local stdio MCP via npm (`npx`)

```bash
npx -y @altdatafeeds/mcp
```

Then ask your AI agent:

> *"Call `altdatafeeds_get_sandbox_key` to mint a free 25-credit key, list the Real Estate Niche Stores, and preview live distressed parcel feeds."*

### Option C - Mint a Free 25-Credit Key via cURL

```bash
curl -sS -X POST https://altdatafeeds.com/api/v1/sandbox-key \
  -H "Content-Type: application/json" \
  -d '{"store_slug":"*"}'
```

Returns an instant `adf_sbx_...` Bearer key with **25 free read credits** (up to 5 rows/query, zero credit card, zero bulk export).

---

## Install in Your AI Client (Copy & Paste)

### Claude Code

```bash
claude mcp add --transport http altdatafeeds https://altdatafeeds.com/mcp
```

Or via local stdio (`npx` from npm):

```bash
claude mcp add altdatafeeds -- npx -y @altdatafeeds/mcp
```

Or with your API key:

```bash
claude mcp add -e ALTDATAFEEDS_API_KEY=adf_sbx_your_key altdatafeeds -- npx -y @altdatafeeds/mcp
```

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "altdatafeeds": {
      "command": "npx",
      "args": ["-y", "@altdatafeeds/mcp"],
      "env": {
        "ALTDATAFEEDS_API_KEY": ""
      }
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "altdatafeeds": {
      "type": "http",
      "url": "https://altdatafeeds.com/mcp"
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "altdatafeeds": {
      "command": "npx",
      "args": ["-y", "@altdatafeeds/mcp"],
      "env": {
        "ALTDATAFEEDS_API_KEY": ""
      }
    }
  }
}
```

### OpenAI Agents SDK

```python
import os
from agents import Agent
from agents.mcp import MCPServerStdio

async with MCPServerStdio(
    name="altdatafeeds",
    params={
        "command": "npx",
        "args": ["-y", "@altdatafeeds/mcp"],
        "env": {
            "ALTDATAFEEDS_API_KEY": os.environ.get("ALTDATAFEEDS_API_KEY", ""),
        },
    },
) as altdatafeeds_mcp:
    agent = Agent(
        name="GroundTruthAnalyst",
        instructions="Verify all corporate, civic, real-estate, and physical-asset claims with AltDataFeeds.",
        mcp_servers=[altdatafeeds_mcp],
    )
```

---

## Hosted Remote MCP - 16 Strictly Read-Only Tools (`https://altdatafeeds.com/mcp`)

Every hosted tool declares `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`, and a human-readable `title`, and attaches a `shinn_pit_receipt_v1` SHA-256 provenance receipt.

| # | Tool Name | Human Title | Access | Description |
| :- | :--- | :--- | :----- | :---------- |
| 1 | `list_stores` | List Industry Data Stores | Free | List all 90 active Niche Data Stores across 8 Departments (filter by department or keyword) |
| 2 | `list_datasets` | List Live Datasets | Free | List or filter live compiled datasets across the 782+ feed catalog or a custom store silo |
| 3 | `search_datasets` | Search Datasets | Free | Search live compiled datasets by keyword or store slug |
| 4 | `preview_dataset` | Preview Dataset Rows | Free | Free structured preview (up to 5 real rows, zero API key required) for any store or dataset slug |
| 5 | `query_store` | Query Industry Data Store | Sandbox / Paid | Query structured rows from any active industry store or compiled dataset with filtering |
| 6 | `get_status_diffs` | Get Store Status Diffs | Sandbox / Paid | Fetch recent status-change alerts and incremental diffs for a published store |
| 7 | `get_pit_history` | Get Point-in-Time History | Sandbox / Paid | Query immutable Point-in-Time (`as_of=YYYY-MM-DD`) observation history for zero-lookahead backtesting |
| 8 | `get_ddq` | Get Compliance DDQ Card | Free | Fetch the FISD-compatible Due Diligence Questionnaire (DDQ) compliance & provenance card for any listing |
| 9 | `prediction_vault_search` | Search Prediction Market Archive | Free / Paid | Search Kalshi + Polymarket resolution-source URLs and ISO-3166 geo/sector event archives |
| 10 | `quant_ownership_facility_spine` | Resolve Company Ownership Spine | Sandbox / Paid | Resolve any public ticker, CIK, LEI, or company name across 4.45M crosswalk + 119.9K EPA/FDA/FMCSA/NOAA facility links |
| 11 | `quant_hazard_ticker_radar` | Scan Physical Hazard Exposure | Sandbox / Paid | Reverse physical hazard radar: find public U.S. tickers with EPA physical plants overlapping recent NOAA storms or USGS quakes |
| 12 | `quant_pit_signals` | Query Point-in-Time Signals | Sandbox / Paid | Query survivorship-free Point-in-Time multi-agency altdata (federal awards, prime-sub contracts, H-1B/PERM, WARN layoffs) |
| 13 | `quant_portfolio_batch_screen` | Screen Portfolio Ticker Basket | Sandbox / Paid | Batch-screen up to 25 tickers or companies in one call for physical plants, OpenFDA sites, FMCSA fleets, and regulatory flags |
| 14 | `civic_search` | Search U.S. Civic Data Feeds | Free | Search live commercial US Civic Panopticon feeds across all 12 veins (meetings, planning/zoning, permits, tax liens, courts, SLED bids, HOAs, bills, utilities, licenses, schools, lobbying) |
| 15 | `historic_5yr_backdata` | Search 5-Year Historical Archives | Free | Search 5-year point-in-time verified backdata archives (sports, politics, entertainment, macro, crypto) |
| 16 | `query_lake` | Query Composable Data Lake | Sandbox / Paid | Query any 7-vault source, recipe, or dynamic cross-vault join across the Data Lake |

> **Local npm stdio bridge (`npx -y @altdatafeeds/mcp`, 17 MCP tools):** Wraps all remote capabilities under `altdatafeeds_*` tool names (including `altdatafeeds_get_sandbox_key`, `altdatafeeds_status`, `altdatafeeds_civic_search`, `altdatafeeds_historic_5yr_backdata`, `altdatafeeds_quant_pit_signals`, and `altdatafeeds_quant_portfolio_batch_screen`) plus built-in MCP Resources `altdatafeeds://status`, `altdatafeeds://feeds`, and `altdatafeeds://pricing`.

---

## 8 Departments · 90 Niche Stores · 782+ Verified Feeds

| Department | Stores | Department Pass | Example Niche Stores |
| :--------- | :----: | :-------------: | :------------------- |
| **Real Estate & Land** | 24 | `$299/mo` | `distressed-sfr-wholesalers`, `probate-estate-re`, `tax-lien-deed-bidders`, `datacenter-solar-bess-siting` |
| **Sports & Event Markets** | 15 | `$199/mo` | `nfl-pro-sharp-edge`, `nba-pro-lineup-ref-edge`, `tennis-atp-wta-surface-edge`, `prediction-markets-macro-politics` |
| **Equities, Futures & Crypto** | 14 | `$299/mo` | `short-seller-dilution-radar`, `event-driven-8k-13d-ma`, `quant-fundamentals-daily-bars`, `turkiye-macro-fx-banking`, `asia-pacific-grid-trade-macro` |
| **B2B, Trade & Logistics** | 12 | `$249/mo` | `enterprise-sales`, `trucking-trade`, `maritime-ports`, `supply-chain-ops`, `global-registries` |
| **Energy, Climate & Physical** | 10 | `$249/mo` | `datacenter-power`, `energy-commodities`, `epa-esg-compliance`, `climate-catastrophe`, `aviation-defense-space` |
| **Civic, Politics & GovCon** | 8 | `$249/mo` | `municipal-civic-intelligence`, `elections-legislatures-money`, `government`, `federal-dockets`, `sanctions-kyb` |
| **Healthcare, Biotech & Safety** | 5 | `$249/mo` | `healthcare-biotech`, `biotech-trials`, `hospital-medtech`, `consumer-safety`, `auto-ev-defects` |
| **Media, Gaming & AI** | 2 | `$199/mo` | `entertainment-media-gaming`, `ai-agents` |

Browse the full directory at <https://altdatafeeds.com/stores> or inspect live machine-readable catalogs at <https://altdatafeeds.com/llms.txt>.

---

## Example Prompts

Drop any of these straight into Claude, ChatGPT, or Cursor after connecting `https://altdatafeeds.com/mcp`:

1. **Portfolio Physical-Risk & Point-in-Time Screen**
   > *"Screen `["XOM", "DOW", "LMT", "UNP", "DE"]` with `quant_portfolio_batch_screen`, scan Texas severe weather plant overlaps via `quant_hazard_ticker_radar`, and pull point-in-time federal contract and workforce signals via `quant_pit_signals` for `LMT` as of `2025-06-30`."*
2. **Municipal Zoning & Permit Intelligence**
   > *"Search U.S. civic feeds with `civic_search` for data center zoning and permits, preview the top dataset slug with `preview_dataset`, and fetch its FISD compliance card with `get_ddq`."*
3. **5-Year Verified Event-Market Backdata**
   > *"Search active Fed rate or macro event markets with `prediction_vault_search`, then pull matching 5-year historical resolution archives via `historic_5yr_backdata`."*
4. **Zero-Card Instant Store Evaluation**
   > *"List all Real Estate & Land stores with `list_stores`, search distressed parcel feeds with `search_datasets`, and preview live rows using `preview_dataset`."*

---

## Self-Serve Pricing (Zero Calls · Cancel in 1 Click)

Every plan is 100% self-serve via Stripe Checkout & Billing Portal - no sales calls, no procurement paperwork, and explicit **Best-Effort / As-Is Self-Serve Terms** backed by automated self-healing pipelines and live freshness headers.

| Plan | Monthly | Annual (2 Months Free) | Included Credits | Scope |
| :--- | :-----: | :--------------------: | :--------------: | :---- |
| **Free Sandbox** | `$0` | `$0` | 25 credits (one-time) | Any Niche Store (max 5 rows/query, no credit card) |
| **Prepaid Agent Wallet** | `$25 / $100 / $500` | One-time (no sub) | 1,250 / 5,500 / 30,000 calls | Pay-per-call `adf_payg_...` key + x402 Base Mainnet USDC schedule |
| **Niche Store** | `$49-$149/mo` | `$490-$1,490/yr` | 3,000-5,000 / mo | 1 Niche Store · CSV/JSON/Parquet + MCP/API · up to 2 seats |
| **Department Pass** | `$199-$299/mo` | `$1,990-$2,990/yr` | 15,000 / mo | All Niche Stores in 1 of 8 Departments · up to 5 seats |
| **All-Access Mall Pass** | `$499/mo` | `$4,990/yr` | 50,000 / mo | All 90 Niche Stores & 782+ verified feeds · unlimited seats |
| **Prepaid Credit Top-Ups** | `$49` / `$199` | One-time | `+10,000` / `+50,000` | Instant reload on any active paid API key |

Get or upgrade an API key anytime at <https://altdatafeeds.com/pricing>.

---

## Environment Variables (Local stdio Bridge)

| Variable | Required | Default | Description |
| :------- | :------: | :------ | :---------- |
| `ALTDATAFEEDS_API_KEY` | No | `""` | Bearer API key (`adf_sbx_...`, `adf_payg_...`, or `adf_live_...`). Leave blank for free discovery or mint a sandbox key via `altdatafeeds_get_sandbox_key`. |
| `ALTDATAFEEDS_BASE_URL` | No | `https://altdatafeeds.com` | Origin override for self-hosted or staging instances. |

## Discovery & Machine-Readable Specs

- **Hosted MCP Endpoint:** <https://altdatafeeds.com/mcp>
- **OAuth 2.1 Authorization Server:** <https://altdatafeeds.com/.well-known/oauth-authorization-server>
- **OAuth 2.1 Protected Resource:** <https://altdatafeeds.com/.well-known/oauth-protected-resource>
- **x402 Agent Pricing Manifest:** <https://altdatafeeds.com/.well-known/x402.json>
- **MCP Registry Manifest:** <https://altdatafeeds.com/server.json>
- **MCP Server Card (SEP-2127):** <https://altdatafeeds.com/.well-known/mcp/server-card.json>
- **AI Catalog Index:** <https://altdatafeeds.com/.well-known/ai-catalog.json>
- **LLMs Directory:** <https://altdatafeeds.com/llms.txt>
- **OpenAPI 3.1 Spec:** <https://altdatafeeds.com/openapi.json>
- **Privacy Policy:** <https://altdatafeeds.com/privacy>
- **Terms of Service:** <https://altdatafeeds.com/terms>

## License

MIT - Copyright © 2026 AltDataFeeds (<https://altdatafeeds.com>)

## Live 2026 Coverage & Discovery Endpoints

- **2026 Pricing & Coverage Benchmark:** <https://altdatafeeds.com/stats>
- **Frequently Asked Questions:** <https://altdatafeeds.com/faq>
- **AI Discovery & Agent Cards:** <https://altdatafeeds.com/.well-known/mcp/server-card.json>, <https://altdatafeeds.com/.well-known/agent-card.json>, <https://altdatafeeds.com/llms.txt>
