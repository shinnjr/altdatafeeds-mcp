# `@altdatafeeds/mcp`

**Data frontier models were never trained on.** 750M+ Ground-Truth Rows · 80 Niche Stores · 599+ Verified Feeds · 17 MCP Tools.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org)
[![MCP Registry](https://img.shields.io/badge/MCP-io.github.shinnjr%2Faltdatafeeds-black.svg)](https://altdatafeeds.com/server.json)

Official Model Context Protocol (MCP) server for [AltDataFeeds](https://altdatafeeds.com) — giving Claude, Cursor, Windsurf, OpenAI Agents, and Goose deterministic, cited, point-in-time access to **750M+ verified public, regulatory, civic, geospatial, sports, and commercial rows** across **80 Niche Stores, 8 Departments, and 599+ verified feeds**.

Out-of-the-box AI agents give everyone the exact same static training data. Over **90%** of AltDataFeeds isn't in ChatGPT or Claude's training weights — live 15-minute/daily feeds, raw government XML/GIS/county filings (including IRS 990-PF foundations where 81% have no website), and newly cross-joined Data Alchemy tables web search cannot aggregate: point-in-time SEC 8-K/Form D filings, 12-vein US municipal civic records, county tax-lien/foreclosure parcels, federal prime-to-subcontract awards, EPA physical plants exposed to live NOAA storms, FMCSA carrier authority lapses, and 5-year verified event-market backdata. `@altdatafeeds/mcp` wires those feeds straight into your agent in **15 seconds — starting with a free `$0` 25-credit Sandbox (no credit card required)**.

- **Zero runtime dependencies** — pure Node.js `>= 20` native `fetch` + stdio JSON-RPC 2.0
- **Free `$0` 25-Credit Sandbox built into MCP** — call `altdatafeeds_get_sandbox_key` right inside your agent chat (no signup, no credit card)
- **Hosted Remote MCP included** — connect directly to `https://altdatafeeds.com/api/v1/mcp` (Streamable HTTP) or run locally via `npx -y @altdatafeeds/mcp`
- **Transparent live freshness** — every query carries `X-Data-Last-Updated` and `X-Data-Cadence-Tier` telemetry under explicit Best-Effort Self-Serve Terms

---

## 15-Second Free Sandbox Quickstart (`$0`, No Credit Card)

### Option A — One-Command Local MCP (Recommended)

```bash
npx -y @altdatafeeds/mcp
```

Then ask your AI agent:

> *"Call `altdatafeeds_get_sandbox_key` to mint a free 25-credit key, list the Real Estate Niche Stores, and preview live distressed parcel feeds."*

### Option B — Mint a Free 25-Credit Key via cURL

```bash
curl -sS -X POST https://altdatafeeds.com/api/v1/sandbox-key \
  -H "Content-Type: application/json" \
  -d '{"store_slug":"*"}'
```

Returns an instant `adf_sbx_...` Bearer key with **25 free read credits** (up to 5 rows/query, zero credit card, zero bulk export).

### Option C — Hosted Remote MCP (Streamable HTTP)

Point any remote-capable MCP client directly at:

```text
https://altdatafeeds.com/api/v1/mcp
```

Pass `Authorization: Bearer <ALTDATAFEEDS_API_KEY>` (optional — discovery and preview tools work immediately without a key).

---

## Install in Your AI Client (Copy & Paste)

### Claude Code

```bash
claude mcp add altdatafeeds -- npx -y @altdatafeeds/mcp
```

Or with your API key:

```bash
claude mcp add -e ALTDATAFEEDS_API_KEY=adf_sbx_your_key altdatafeeds -- npx -y @altdatafeeds/mcp
```

Or via Hosted Streamable HTTP:

```bash
claude mcp add --transport http altdatafeeds https://altdatafeeds.com/api/v1/mcp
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
      "command": "npx",
      "args": ["-y", "@altdatafeeds/mcp"],
      "env": {
        "ALTDATAFEEDS_API_KEY": ""
      }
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

### Goose

Add to `~/.config/goose/config.yaml`:

```yaml
extensions:
  altdatafeeds:
    name: altdatafeeds
    type: stdio
    cmd: npx
    args: ["-y", "@altdatafeeds/mcp"]
    envs:
      ALTDATAFEEDS_API_KEY: ""
    enabled: true
```

---

## Complete 17-Tool Reference

Every tool carries standard MCP `annotations` (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`).

| # | Tool | Access | Description |
| :- | :--- | :----- | :---------- |
| 1 | `altdatafeeds_get_sandbox_key` | Free (`$0`) | Mint a free one-time 25-credit Sandbox key (`adf_sbx_...`, no credit card, max 5 rows/query) for any Niche Store or `*` |
| 2 | `altdatafeeds_status` | Free | Live 5-tier freshness telemetry, portfolio truth ledger, vault availability, and Best-Effort service status |
| 3 | `altdatafeeds_list_stores` | Free | Browse all 80 Niche Stores across 8 Departments (filter by `pillar`), or inspect full catalog listings for one `store_slug` |
| 4 | `altdatafeeds_search_feeds` | Free | Search all 80 Niche Stores and 599+ verified feeds by keyword, department, or `store_slug` |
| 5 | `altdatafeeds_preview_dataset` | Free | Inspect live sample rows for any dataset slug with optional `q` filter and zero credit card |
| 6 | `altdatafeeds_query_store` | Sandbox / Paid | Query structured rows from any Niche Store or dataset slug (up to 5 rows in Sandbox; up to 100 rows/call on paid plans) |
| 7 | `altdatafeeds_query_lake` | Sandbox / Paid | Run targeted SQL/composable queries or cross-vault Data Alchemy join recipes across the Data Lake |
| 8 | `altdatafeeds_civic_search` | Free | Search live US Civic Panopticon feeds across all 12 veins (meetings, planning/zoning, permits, tax liens, courts, SLED bids, HOAs, bills, utilities, licenses, schools, lobbying) |
| 9 | `altdatafeeds_historic_5yr_backdata` | Free | Search and preview 5-year point-in-time verified backdata archives (sports, politics, entertainment, macro, crypto) |
| 10 | `altdatafeeds_prediction_vault_search` | Sandbox / Paid | Search Kalshi & Polymarket prediction markets, resolution-source URLs, and sector tags |
| 11 | `altdatafeeds_get_ddq` | Free | Fetch the FISD-compatible Due Diligence Questionnaire (DDQ) and primary-source provenance card for any dataset slug |
| 12 | `altdatafeeds_get_status_diffs` | Sandbox / Paid | Fetch recent status-change alerts and diffs for a live store |
| 13 | `altdatafeeds_get_pit_history` | Sandbox / Paid | Query immutable Point-in-Time (`as_of=YYYY-MM-DD`) observation history for zero-lookahead backtesting |
| 14 | `altdatafeeds_quant_ownership_facility_spine` | Sandbox / Paid | Resolve ticker, CIK, LEI, or company name across 4.45M crosswalk records + EPA/FDA/FMCSA/NOAA physical facilities |
| 15 | `altdatafeeds_quant_hazard_ticker_radar` | Sandbox / Paid | Reverse-screen public U.S. tickers whose physical plants overlap recent NOAA severe storms or USGS earthquakes |
| 16 | `altdatafeeds_quant_pit_signals` | Sandbox / Paid | Query Point-in-Time workforce, WARN layoff, H-1B/PERM hiring velocity, federal awards, and supply-chain signals by ticker |
| 17 | `altdatafeeds_quant_portfolio_batch_screen` | Sandbox / Paid | Batch-screen a list of stock tickers against corporate ownership trees, EPA/FDA/FMCSA physical risk, and regulatory filings |

Built-in MCP Resources: `altdatafeeds://status`, `altdatafeeds://feeds`, `altdatafeeds://pricing`.

---

## 8 Departments · 80 Niche Stores

| Department | Stores | Department Pass | Example Niche Stores |
| :--------- | :----: | :-------------: | :------------------- |
| **Real Estate & Land** | 24 | `$299/mo` | `distressed-sfr-wholesalers`, `probate-estate-re`, `tax-lien-deed-bidders`, `datacenter-solar-bess-siting` |
| **Sports & Event Markets** | 15 | `$199/mo` | `nfl-pro-sharp-edge`, `nba-pro-lineup-ref-edge`, `tennis-atp-wta-surface-edge`, `prediction-markets-macro-politics` |
| **Equities, Futures & Crypto** | 10 | `$299/mo` | `short-seller-dilution-radar`, `event-driven-8k-13d-ma`, `quant-fundamentals-daily-bars`, `crypto-derivatives-microstructure` |
| **B2B, Trade & Logistics** | 9 | `$249/mo` | `enterprise-sales`, `trucking-trade`, `maritime-ports`, `supply-chain-ops`, `global-registries` |
| **Civic, Politics & GovCon** | 7 | `$249/mo` | `municipal-civic-intelligence`, `elections-legislatures-money`, `government`, `federal-dockets`, `sanctions-kyb` |
| **Energy, Climate & Physical** | 7 | `$249/mo` | `datacenter-power`, `energy-commodities`, `epa-esg-compliance`, `climate-catastrophe`, `aviation-defense-space` |
| **Healthcare, Biotech & Safety** | 5 | `$249/mo` | `healthcare-biotech`, `biotech-trials`, `hospital-medtech`, `consumer-safety`, `auto-ev-defects` |
| **Media, Gaming & AI** | 2 | `$199/mo` | `entertainment-media-gaming`, `ai-agents` |

Browse the full directory at <https://altdatafeeds.com/stores> or inspect live machine-readable catalogs at <https://altdatafeeds.com/llms.txt>.

---

## "Boss-Mode" Example Prompts

Drop any of these straight into Claude Code, Cursor, or Claude Desktop after adding `@altdatafeeds/mcp`:

1. **Portfolio Physical-Risk & Point-in-Time Screen**
   > *"Use `altdatafeeds_quant_portfolio_batch_screen` on `["XOM", "DOW", "LMT", "UNP", "DE"]` and run `altdatafeeds_quant_hazard_ticker_radar` for severe hail or storm exposure in Texas over the last 30 days. Then pull `altdatafeeds_quant_pit_signals` for the top exposed ticker with `as_of="2025-06-30"`."*
2. **Municipal Zoning & Permit Alpha**
   > *"Search `altdatafeeds_civic_search` with `vein="planning_zoning"` and `q="data center"`, then preview the top two dataset slugs with `altdatafeeds_preview_dataset` and pull their FISD provenance via `altdatafeeds_get_ddq`."*
3. **5-Year Verified Event-Market Backdata**
   > *"Call `altdatafeeds_prediction_vault_search` for active Fed rate or macro contracts, then find matching 5-year historical resolution archives via `altdatafeeds_historic_5yr_backdata`."*
4. **Zero-Card Instant Store Evaluation**
   > *"Mint a free 25-credit key with `altdatafeeds_get_sandbox_key`, list all stores in the `real-estate` department via `altdatafeeds_list_stores`, and run a 5-row live query on `distressed-sfr-wholesalers` with `altdatafeeds_query_store`."*

---

## Self-Serve Pricing (Zero Calls · Unlimited Seats · Cancel in 1 Click)

Every plan is 100% self-serve via Stripe Checkout & Billing Portal — no sales calls, no procurement paperwork, no per-seat fees, and explicit **Best-Effort / As-Is Self-Serve Terms** backed by automated self-healing pipelines and live freshness headers.

| Plan | Monthly | Annual (2 Months Free) | Included Credits | Scope |
| :--- | :-----: | :--------------------: | :--------------: | :---- |
| **Free Sandbox** | `$0` | `$0` | 25 credits (one-time) | Any Niche Store (max 5 rows/query, no credit card) |
| **Niche Store** | `$49–$149/mo` | `$490–$1,490/yr` | 3,000–6,000 / mo | 1 Niche Store · CSV/JSON/Parquet + MCP/API · unlimited seats |
| **Department Pass** | `$199–$299/mo` | `$1,990–$2,990/yr` | 12,000–15,000 / mo | All Niche Stores in 1 of 8 Departments · unlimited seats |
| **All-Access Mall Pass** | `$499/mo` | `$4,990/yr` | 50,000 / mo | All 80 Niche Stores & 599+ verified feeds · unlimited seats |
| **Prepaid Credit Top-Ups** | `$49` / `$199` | One-time | `+10,000` / `+50,000` | Instant reload on any active paid API key |

Get or upgrade an API key anytime at <https://altdatafeeds.com/pricing>.

---

## Environment Variables

| Variable | Required | Default | Description |
| :------- | :------: | :------ | :---------- |
| `ALTDATAFEEDS_API_KEY` | No | `""` | Bearer API key (`adf_sbx_...` or `adf_live_...`). Leave blank for free discovery or mint a sandbox key via `altdatafeeds_get_sandbox_key`. |
| `ALTDATAFEEDS_BASE_URL` | No | `https://altdatafeeds.com` | Origin override for self-hosted or staging instances. |

## Discovery & Machine-Readable Specs

- **MCP Registry Manifest:** <https://altdatafeeds.com/server.json>
- **MCP Server Card (SEP-2127):** <https://altdatafeeds.com/.well-known/mcp/server-card.json>
- **AI Catalog Index:** <https://altdatafeeds.com/.well-known/ai-catalog.json>
- **LLMs Directory:** <https://altdatafeeds.com/llms.txt>
- **OpenAPI 3.1 Spec:** <https://altdatafeeds.com/openapi.json>

## License

MIT — Copyright © 2026 AltDataFeeds (<https://altdatafeeds.com>)
