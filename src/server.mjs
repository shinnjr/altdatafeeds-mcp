import { createInterface } from "node:readline";

export const DEFAULT_BASE_URL = "https://altdatafeeds.com";
export const CHECKOUT_PRICING_URL = "https://altdatafeeds.com/pricing";
export const MCP_QUOTA_PRICING_URL = "https://altdatafeeds.com/pricing?source=mcp_quota";
export const PROTOCOL_VERSION = "2024-11-05";
export const SERVER_INFO = Object.freeze({
  name: "@altdatafeeds/mcp",
  version: "1.0.0",
});

const READ_ONLY_TOOL_ANNOTATIONS = Object.freeze({
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
});

const SANDBOX_MINT_TOOL_ANNOTATIONS = Object.freeze({
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
});

export const BUILTIN_TOOLS = Object.freeze([
  {
    name: "altdatafeeds_status",
    description:
      "Check live AltDataFeeds 5-tier data freshness telemetry, portfolio truth ledger, vault availability, and Best-Effort self-serve status (no API key required).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_get_sandbox_key",
    description:
      "Mint a free one-time 25-credit Sandbox MCP/API key ($0, no credit card, max 5 rows per query, zero bulk export) to test any Niche Store immediately.",
    inputSchema: {
      type: "object",
      properties: {
        store_slug: {
          type: "string",
          description:
            "Optional Niche Store slug to scope the free 25-credit sandbox key (defaults to '*').",
        },
      },
      additionalProperties: false,
    },
    annotations: SANDBOX_MINT_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_list_stores",
    description:
      "List all plain-English AltDataFeeds Niche Stores & Departments with value-graded pricing ($49–$149/mo), cadence badges, and sample slugs, or inspect one store by store_slug (no API key required).",
    inputSchema: {
      type: "object",
      properties: {
        pillar: {
          type: "string",
          description:
            "Optional Department or pillar filter (e.g. real-estate, sports-events, equities-macro, civic-govcon).",
        },
        store_slug: {
          type: "string",
          description: "Optional store slug to fetch detailed product listings for one store.",
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_search_feeds",
    description:
      "Search AltDataFeeds Niche Stores and live catalog datasets by keyword, department, or store_slug (no API key required).",
    inputSchema: {
      type: "object",
      properties: {
        q: {
          type: "string",
          description: "Search query across stores, registries, and dataset slugs.",
        },
        pillar: { type: "string", description: "Optional department/pillar filter." },
        store_slug: {
          type: "string",
          description: "Optional store slug to search within one store.",
        },
        limit: { type: "integer", description: "Max matching items (default 20, max 100)." },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_preview_dataset",
    description:
      "Fetch free live sample preview rows for any dataset slug with zero credit card (GET /api/v1/products/{slug}/preview).",
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: {
        slug: { type: "string", description: "Dataset or store slug." },
        q: { type: "string", description: "Optional keyword filter." },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_query_store",
    description:
      "Query structured rows from any active Niche Store or dataset slug (up to 5 rows free or sandbox; up to 100 rows/call with paid key).",
    inputSchema: {
      type: "object",
      required: ["store_slug"],
      properties: {
        store_slug: { type: "string" },
        dataset_slug: { type: "string" },
        q: { type: "string" },
        limit: { type: "integer" },
        offset: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_query_lake",
    description:
      "Run targeted SQL/composable queries or Data Alchemy cross-vault recipes on the Data Lake.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", description: "source, recipe, or compose" },
        source: { type: "string" },
        recipe: { type: "string" },
        q: { type: "string" },
        limit: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_civic_search",
    description:
      "Search live US Civic Panopticon datasets across all 12 veins (meetings, planning/zoning, permits, tax liens, courts, SLED bids, HOAs, bills, utilities, licenses, schools, lobbying).",
    inputSchema: {
      type: "object",
      properties: {
        vein: {
          type: "string",
          description:
            "Optional civic vein filter (e.g. planning_zoning, permits_code, bids_contracts_budgets).",
        },
        q: { type: "string", description: "Keyword filter." },
        limit: { type: "integer", description: "Max rows (default 10)." },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_historic_5yr_backdata",
    description:
      "Search and preview Kopek Tides 5-year point-in-time verified backdata archives (sports, politics, entertainment, macro, crypto).",
    inputSchema: {
      type: "object",
      properties: {
        q: {
          type: "string",
          description: "Archive keyword (e.g. nfl, tennis, billboard, elections, macro).",
        },
        limit: { type: "integer", description: "Max items (default 10)." },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_prediction_vault_search",
    description:
      "Search Kalshi & Polymarket prediction markets, resolution-source URLs, and sector tags.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string" },
        venue: { type: "string" },
        sector: { type: "string" },
        limit: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_get_ddq",
    description:
      "Fetch the FISD-compatible Due Diligence Questionnaire (DDQ) and provenance card for any dataset slug.",
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: { slug: { type: "string" } },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_get_status_diffs",
    description: "Fetch recent status-change alerts and diffs for a live store.",
    inputSchema: {
      type: "object",
      required: ["store_slug"],
      properties: { store_slug: { type: "string" }, limit: { type: "integer" } },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_get_pit_history",
    description: "Query immutable Point-in-Time (as_of=) observation history for a live store.",
    inputSchema: {
      type: "object",
      required: ["store_slug"],
      properties: {
        store_slug: { type: "string" },
        record_id: { type: "string" },
        as_of: { type: "string" },
        limit: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_quant_ownership_facility_spine",
    description:
      "Resolve ticker, CIK, LEI, or company name across 4.45M crosswalk + EPA/FDA/FMCSA/NOAA physical facilities.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string" },
        ticker: { type: "string" },
        as_of: { type: "string" },
        limit: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_quant_hazard_ticker_radar",
    description:
      "Find public U.S. tickers with EPA physical plants exposed to recent NOAA severe storms or USGS quakes.",
    inputSchema: {
      type: "object",
      properties: {
        state: { type: "string" },
        hazard: { type: "string" },
        since: { type: "string" },
        limit: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_quant_pit_signals",
    description:
      "Query Point-in-Time workforce, WARN layoff, H-1B hiring, and supply-chain signals for a public ticker or company.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string" },
        ticker: { type: "string" },
        as_of: { type: "string" },
        limit: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
  {
    name: "altdatafeeds_quant_portfolio_batch_screen",
    description:
      "Batch-screen a list of stock tickers against ownership trees, EPA/FDA/FMCSA physical risk, and regulatory filings.",
    inputSchema: {
      type: "object",
      properties: {
        tickers: { type: "array", items: { type: "string" } },
        as_of: { type: "string" },
        limit_per_ticker: { type: "integer" },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_TOOL_ANNOTATIONS,
  },
]);

export const BUILTIN_RESOURCES = Object.freeze([
  {
    uri: "altdatafeeds://status",
    name: "AltDataFeeds Lakehouse Status",
    description:
      "Live vault availability, public registry row counts, and 5-tier freshness telemetry.",
    mimeType: "application/json",
  },
  {
    uri: "altdatafeeds://feeds",
    name: "AltDataFeeds Store & Dataset Directory",
    description:
      "All 80 Niche Stores across 8 Departments and 599+ verified feed slugs (2.36B+ rows).",
    mimeType: "application/json",
  },
  {
    uri: "altdatafeeds://pricing",
    name: "AltDataFeeds Self-Serve Pricing & Free Sandbox",
    description:
      "Free 25-credit Sandbox ($0), Niche Store ($49–$149/mo), Department Pass ($199–$299/mo), and All-Access Mall Pass ($499/mo).",
    mimeType: "text/plain",
  },
]);

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function jsonRpcError(id, code, message, data = undefined) {
  const err = { code, message };
  if (data !== undefined) err.data = data;
  return { jsonrpc: "2.0", id, error: err };
}

function textToolResult(text, isError = false) {
  const result = {
    content: [{ type: "text", text: String(text) }],
  };
  if (isError) result.isError = true;
  return result;
}

function jsonToolResult(payload) {
  return textToolResult(JSON.stringify(payload, null, 2), false);
}

function extractMessageFromPayload(data, rawText) {
  if (data && typeof data === "object") {
    if (typeof data.message === "string" && data.message.trim()) return data.message.trim();
    if (typeof data.error === "string" && data.error.trim()) return data.error.trim();
    if (data.error && typeof data.error === "object" && typeof data.error.message === "string") {
      return data.error.message.trim();
    }
  }
  return String(rawText || "")
    .trim()
    .slice(0, 300);
}

function resolveAbsoluteUrl(rawUrl, baseUrl = DEFAULT_BASE_URL) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      return new URL(trimmed).toString();
    }
    if (trimmed.startsWith("/")) {
      const origin = String(baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
      return new URL(trimmed, `${origin}/`).toString();
    }
  } catch {
    return "";
  }
  return "";
}

function buildAgentAccessErrorResult({
  status,
  toolName,
  message,
  data,
  retryAfter,
  baseUrl = DEFAULT_BASE_URL,
}) {
  const cleanBase = String(baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const checkoutFromPayload = resolveAbsoluteUrl(
    data && typeof data === "object" ? data.checkout_url : "",
    cleanBase,
  );
  const extraPricing = resolveAbsoluteUrl(
    data && typeof data === "object" ? data.pricing_url : "",
    cleanBase,
  );
  const primaryUpgradeUrl =
    status === 402 || status === 429 ? MCP_QUOTA_PRICING_URL : CHECKOUT_PRICING_URL;

  const lines = [];
  if (status === 402) {
    lines.push(
      `Payment Required (HTTP 402) when calling "${toolName}". Call altdatafeeds_get_sandbox_key for a free 25-credit sandbox key ($0, no credit card) or upgrade to a self-serve plan.`,
    );
  } else if (status === 429) {
    lines.push(
      `Quota Exceeded / Rate Limited (HTTP 429) when calling "${toolName}". Your API key monthly quota or rate limit has been reached.`,
    );
  } else if (status === 401) {
    lines.push(
      `Authentication Failed (HTTP 401) when calling "${toolName}". Your ALTDATAFEEDS_API_KEY is missing, revoked, or invalid.`,
    );
  } else {
    lines.push(
      `Access Denied (HTTP ${status}) when calling "${toolName}". Your current key does not include access to this dataset or store.`,
    );
  }

  if (message) lines.push(`Server detail: ${message}`);
  if (retryAfter) lines.push(`Retry-After: ${retryAfter} seconds`);
  if (status === 402 || status === 429) {
    lines.push(`Upgrade or top up credits self-serve at: ${primaryUpgradeUrl}`);
    lines.push(
      "Self-serve plans ($49–$499/mo, unlimited seats) or prepaid credit top-ups ($49 for +10,000 credits / $199 for +50,000 credits) activate instantly via Stripe.",
    );
  } else {
    lines.push(`Get or upgrade an API key at: ${primaryUpgradeUrl}`);
  }
  if (checkoutFromPayload && checkoutFromPayload !== primaryUpgradeUrl) {
    lines.push(`Direct checkout URL: ${checkoutFromPayload}`);
  } else if (
    extraPricing &&
    extraPricing !== primaryUpgradeUrl &&
    extraPricing !== CHECKOUT_PRICING_URL &&
    extraPricing !== `${cleanBase}/pricing` &&
    extraPricing !== `${cleanBase}/#pricing` &&
    extraPricing !== `${DEFAULT_BASE_URL}/#pricing`
  ) {
    lines.push(`Pricing URL: ${extraPricing}`);
  }
  lines.push(
    "Tip: Call altdatafeeds_get_sandbox_key for a free 25-credit sandbox key ($0, no credit card), or use free discovery tools (altdatafeeds_status, altdatafeeds_list_stores, altdatafeeds_search_feeds, altdatafeeds_preview_dataset).",
  );

  return textToolResult(lines.join("\n"), true);
}

function parseJsonSafe(rawText) {
  if (!rawText?.trim()) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

function inferStatusFromRpcError(errObj) {
  const msg = String(errObj?.message || "");
  const code = errObj?.code;
  const prefixMatch = msg.match(/^\s*(401|402|403|429)\s*:/);
  if (prefixMatch) return Number(prefixMatch[1]);
  if (code === -32001) {
    if (/quota|rate.?limit/i.test(msg)) return 429;
    if (/payment|subscription|pass required/i.test(msg)) return 402;
    if (/forbidden|mismatch|scope/i.test(msg)) return 403;
    return 401;
  }
  if (/payment_required/i.test(msg)) return 402;
  if (/quota_exceeded/i.test(msg)) return 429;
  return null;
}

function normalizeToolResult(result) {
  if (result && typeof result === "object" && Array.isArray(result.content)) {
    return result;
  }
  if (typeof result === "string") {
    return textToolResult(result, false);
  }
  return jsonToolResult(result ?? {});
}

function tokenizeSearchQuery(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(
      (t) =>
        t.length >= 2 &&
        !["the", "and", "for", "with", "from", "data", "feed", "feeds"].includes(t),
    );
}

function matchesAllTokens(haystack, tokens) {
  if (!tokens.length) return true;
  const low = String(haystack || "").toLowerCase();
  return tokens.every((tok) => {
    if (low.includes(tok)) return true;
    if (tok.endsWith("s") && tok.length > 3 && low.includes(tok.slice(0, -1))) return true;
    if (tok.endsWith("ing") && tok.length > 5 && low.includes(tok.slice(0, -3))) return true;
    return false;
  });
}

function filterFeedsCatalog(feedsPayload, { q = "", pillar = "", limit = 20 } = {}) {
  const stores = Array.isArray(feedsPayload?.stores) ? feedsPayload.stores : [];
  const cleanQ = String(q || "")
    .trim()
    .toLowerCase();
  const tokens = tokenizeSearchQuery(cleanQ);
  const cleanPillar = String(pillar || "")
    .trim()
    .toLowerCase();
  const safeLimit = Math.max(1, Math.min(Number(limit) || 20, 100));

  const matchedStores = [];
  const matchedDatasets = [];
  const seenDatasets = new Set();

  for (const store of stores) {
    if (cleanPillar && String(store?.pillar || "").toLowerCase() !== cleanPillar) {
      continue;
    }
    const slugs = Array.isArray(store?.productSlugs) ? store.productSlugs : [];
    const storeText = [
      store?.slug,
      store?.brand,
      store?.shortLabel,
      store?.tagline,
      store?.thesis,
      store?.targetBuyers,
      Array.isArray(store?.registries) ? store.registries.join(" ") : "",
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchingSlugs = tokens.length
      ? slugs.filter((s) =>
          matchesAllTokens(`${String(s).replace(/[-_]+/g, " ")} ${storeText}`, tokens),
        )
      : slugs;
    const directSlugMatches = tokens.length
      ? slugs.filter((s) => matchesAllTokens(String(s).replace(/[-_]+/g, " "), tokens))
      : slugs;
    const storeMatches =
      !tokens.length || matchesAllTokens(storeText, tokens) || directSlugMatches.length > 0;
    const pickedSlugs = directSlugMatches.length
      ? directSlugMatches
      : storeMatches
        ? slugs
        : matchingSlugs;

    if (storeMatches) {
      matchedStores.push({
        slug: store.slug,
        brand: store.brand,
        pillar: store.pillar,
        shortLabel: store.shortLabel,
        tagline: store.tagline,
        seasonalPassUsd: store.seasonalPassUsd,
        productCount: store.productCount,
        totalCompiledRows: store.totalCompiledRows,
        matchingSlugs: pickedSlugs.slice(0, 8),
        url: store.url,
      });
    }

    for (const slug of pickedSlugs.slice(0, directSlugMatches.length ? 20 : 6)) {
      if (seenDatasets.has(slug)) continue;
      seenDatasets.add(slug);
      matchedDatasets.push({
        slug,
        store_slug: store.slug,
        store_brand: store.brand,
        pillar: store.pillar,
        preview_hint: `Call altdatafeeds_preview_dataset with slug="${slug}"`,
      });
    }
  }

  return {
    ok: true,
    query: q || null,
    pillar: pillar || null,
    stores_matched: matchedStores.length,
    datasets_matched: matchedDatasets.length,
    stores: matchedStores.slice(0, safeLimit),
    datasets: matchedDatasets.slice(0, safeLimit),
  };
}

function filterStoreProducts(storePayload, { q = "", limit = 20 } = {}) {
  const products = Array.isArray(storePayload?.products) ? storePayload.products : [];
  const cleanQ = String(q || "")
    .trim()
    .toLowerCase();
  const safeLimit = Math.max(1, Math.min(Number(limit) || 20, 100));
  const filtered = cleanQ
    ? products.filter((p) => {
        const hay = [
          p?.slug,
          p?.title,
          p?.domain,
          p?.description,
          Array.isArray(p?.columns) ? p.columns.join(" ") : "",
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(cleanQ);
      })
    : products;
  return {
    ok: true,
    query: q || null,
    store: storePayload?.store?.slug || null,
    products_matched: filtered.length,
    products: filtered.slice(0, safeLimit),
  };
}

export function createMcpServer({
  baseUrl = process.env.ALTDATAFEEDS_BASE_URL || DEFAULT_BASE_URL,
  apiKey = process.env.ALTDATAFEEDS_API_KEY || "",
  fetchImpl = globalThis.fetch,
  timeoutMs = 30_000,
} = {}) {
  const resolvedBaseUrl = String(baseUrl || DEFAULT_BASE_URL)
    .trim()
    .replace(/\/+$/, "");
  const resolvedApiKey = String(apiKey || "").trim();
  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch implementation is required (Node >= 20 native fetch).");
  }

  const requestUpstream = async (path, { method = "GET", body = undefined } = {}) => {
    const headers = {
      Accept: "application/json",
      "User-Agent": `${SERVER_INFO.name}/${SERVER_INFO.version}`,
    };
    if (resolvedApiKey) {
      headers.Authorization = `Bearer ${resolvedApiKey}`;
    }
    const init = {
      method,
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }
    const res = await fetchImpl(`${resolvedBaseUrl}${path}`, init);
    const text = await res.text();
    const data = parseJsonSafe(text);
    const retryAfter = res.headers?.get?.("retry-after") || null;
    return {
      ok: res.ok,
      status: res.status,
      retryAfter,
      data,
      text,
    };
  };

  const runRestTool = async (toolName, path) => {
    const res = await requestUpstream(path, { method: "GET" });
    if (res.status === 402 || res.status === 429 || res.status === 401 || res.status === 403) {
      return {
        toolResult: buildAgentAccessErrorResult({
          status: res.status,
          toolName,
          message: extractMessageFromPayload(res.data, res.text),
          data: res.data,
          retryAfter: res.retryAfter,
          baseUrl: resolvedBaseUrl,
        }),
      };
    }
    if (!res.ok) {
      return {
        toolResult: textToolResult(
          `AltDataFeeds REST error (HTTP ${res.status}) calling ${path}: ${extractMessageFromPayload(res.data, res.text) || "request failed"}`,
          true,
        ),
      };
    }
    return { data: res.data ?? {} };
  };

  const handleBuiltinTool = async (toolName, args, id) => {
    if (toolName === "altdatafeeds_status") {
      const out = await runRestTool(toolName, "/api/v1/status");
      return out.toolResult
        ? jsonRpcResult(id, out.toolResult)
        : jsonRpcResult(id, jsonToolResult(out.data));
    }

    if (toolName === "altdatafeeds_list_stores") {
      const storeSlug = String(args?.store_slug || args?.slug || "").trim();
      if (storeSlug) {
        const out = await runRestTool(toolName, `/api/v1/stores/${encodeURIComponent(storeSlug)}`);
        return out.toolResult
          ? jsonRpcResult(id, out.toolResult)
          : jsonRpcResult(id, jsonToolResult(out.data));
      }
      const out = await runRestTool(toolName, "/api/v1/feeds");
      if (out.toolResult) return jsonRpcResult(id, out.toolResult);
      const pillarFilter = String(args?.pillar || "")
        .trim()
        .toLowerCase();
      const payload = out.data || {};
      const rawStores = Array.isArray(payload.stores) ? payload.stores : [];
      const filteredStores = pillarFilter
        ? rawStores.filter((s) => String(s?.pillar || "").toLowerCase() === pillarFilter)
        : rawStores;
      // Keep context payload compact (<15KB) — pass store_slug to fetch full product listings
      const compactStores = filteredStores.map((s) => ({
        slug: s.slug,
        brand: s.brand,
        pillar: s.pillar,
        tagline: String(s.tagline || "").slice(0, 120),
        productCount: Number(
          s.productCount || (Array.isArray(s.productSlugs) ? s.productSlugs.length : 0),
        ),
        sampleSlugs: Array.isArray(s.productSlugs) ? s.productSlugs.slice(0, 3) : [],
        url: s.url,
      }));
      return jsonRpcResult(
        id,
        jsonToolResult({
          ok: true,
          ...(pillarFilter ? { pillar_filter: pillarFilter } : {}),
          stores_count: compactStores.length,
          total_datasets: Number(payload.total_datasets || payload.catalog_datasets_count || 0),
          hint: "Pass store_slug to altdatafeeds_list_stores for full product listings, or use altdatafeeds_search_feeds(q).",
          stores: compactStores,
        }),
      );
    }

    if (toolName === "altdatafeeds_search_feeds") {
      const q = String(args?.q || args?.query || "");
      const pillar = String(args?.pillar || "");
      const storeSlug = String(args?.store_slug || "").trim();
      const limit = args?.limit ?? 20;
      if (storeSlug) {
        const out = await runRestTool(toolName, `/api/v1/stores/${encodeURIComponent(storeSlug)}`);
        if (out.toolResult) return jsonRpcResult(id, out.toolResult);
        return jsonRpcResult(id, jsonToolResult(filterStoreProducts(out.data, { q, limit })));
      }
      const out = await runRestTool(toolName, "/api/v1/feeds");
      if (out.toolResult) return jsonRpcResult(id, out.toolResult);
      return jsonRpcResult(id, jsonToolResult(filterFeedsCatalog(out.data, { q, pillar, limit })));
    }

    if (toolName === "altdatafeeds_preview_dataset") {
      const slug = String(args?.slug || args?.dataset_slug || args?.product_slug || "").trim();
      if (!slug) {
        return jsonRpcError(
          id,
          -32602,
          "Invalid params: 'slug' is required for altdatafeeds_preview_dataset",
        );
      }
      const q = String(args?.q || "").trim();
      const qs = q ? `?q=${encodeURIComponent(q)}` : "";
      const out = await runRestTool(
        toolName,
        `/api/v1/products/${encodeURIComponent(slug)}/preview${qs}`,
      );
      return out.toolResult
        ? jsonRpcResult(id, out.toolResult)
        : jsonRpcResult(id, jsonToolResult(out.data));
    }

    if (toolName === "altdatafeeds_get_sandbox_key") {
      const storeSlug = String(args?.store_slug || "*").trim() || "*";
      const res = await requestUpstream("/api/v1/sandbox-key", {
        method: "POST",
        body: { store_slug: storeSlug },
      });
      if (!res.ok) {
        return jsonRpcResult(
          id,
          buildAgentAccessErrorResult({
            status: res.status,
            toolName,
            message: extractMessageFromPayload(res.data, res.text),
            data: res.data,
            retryAfter: res.retryAfter,
            baseUrl: resolvedBaseUrl,
          }),
        );
      }
      return jsonRpcResult(id, jsonToolResult(res.data ?? {}));
    }

    if (toolName === "altdatafeeds_civic_search") {
      const qParts = ["civic", String(args?.vein || ""), String(args?.q || "")]
        .filter(Boolean)
        .join(" ");
      const out = await runRestTool(toolName, "/api/v1/feeds");
      if (out.toolResult) return jsonRpcResult(id, out.toolResult);
      return jsonRpcResult(
        id,
        jsonToolResult(filterFeedsCatalog(out.data, { q: qParts, limit: args?.limit ?? 15 })),
      );
    }

    if (toolName === "altdatafeeds_historic_5yr_backdata") {
      const qParts = String(args?.q || "5yr").trim();
      const out = await runRestTool(toolName, "/api/v1/feeds");
      if (out.toolResult) return jsonRpcResult(id, out.toolResult);
      return jsonRpcResult(
        id,
        jsonToolResult(filterFeedsCatalog(out.data, { q: qParts, limit: args?.limit ?? 15 })),
      );
    }

    const BRIDGE_ALIAS_MAP = {
      altdatafeeds_query_store: "query_store",
      altdatafeeds_query_lake: "query_lake",
      altdatafeeds_prediction_vault_search: "prediction_vault_search",
      altdatafeeds_get_ddq: "get_ddq",
      altdatafeeds_get_status_diffs: "get_status_diffs",
      altdatafeeds_get_pit_history: "get_pit_history",
      altdatafeeds_quant_ownership_facility_spine: "quant_ownership_facility_spine",
      altdatafeeds_quant_hazard_ticker_radar: "quant_hazard_ticker_radar",
      altdatafeeds_quant_pit_signals: "quant_pit_signals",
      altdatafeeds_quant_portfolio_batch_screen: "quant_portfolio_batch_screen",
    };
    if (Object.hasOwn(BRIDGE_ALIAS_MAP, toolName)) {
      return bridgeToolCall(BRIDGE_ALIAS_MAP[toolName], args, id);
    }

    return null;
  };

  const bridgeToolsList = async () => {
    const merged = [...BUILTIN_TOOLS];
    const seenNames = new Set(BUILTIN_TOOLS.map((t) => t.name));
    try {
      const res = await requestUpstream("/api/v1/mcp", {
        method: "POST",
        body: { jsonrpc: "2.0", id: "tools-list", method: "tools/list", params: {} },
      });
      const remoteTools = res.ok ? res.data?.result?.tools : null;
      if (Array.isArray(remoteTools)) {
        for (const tool of remoteTools) {
          if (tool && typeof tool.name === "string" && !seenNames.has(tool.name)) {
            seenNames.add(tool.name);
            merged.push(tool);
          }
        }
      }
    } catch {
      // Gracefully expose zero-key discovery tools even if upstream MCP bridge is unreachable
    }
    return merged;
  };

  const bridgeToolCall = async (toolName, args, id) => {
    let res;
    try {
      res = await requestUpstream("/api/v1/mcp", {
        method: "POST",
        body: {
          jsonrpc: "2.0",
          id,
          method: "tools/call",
          params: { name: toolName, arguments: args },
        },
      });
    } catch (err) {
      return jsonRpcError(
        id,
        -32603,
        `Upstream MCP request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    if (res.status === 402 || res.status === 429 || res.status === 401 || res.status === 403) {
      return jsonRpcResult(
        id,
        buildAgentAccessErrorResult({
          status: res.status,
          toolName,
          message: extractMessageFromPayload(res.data, res.text),
          data: res.data,
          retryAfter: res.retryAfter,
          baseUrl: resolvedBaseUrl,
        }),
      );
    }

    if (!res.ok) {
      return jsonRpcResult(
        id,
        textToolResult(
          `Upstream AltDataFeeds MCP returned HTTP ${res.status}: ${extractMessageFromPayload(res.data, res.text) || "request failed"}`,
          true,
        ),
      );
    }

    if (!res.data || typeof res.data !== "object") {
      return jsonRpcError(id, -32603, "Invalid JSON-RPC response from upstream MCP server");
    }

    if (res.data.error) {
      const inferredStatus = inferStatusFromRpcError(res.data.error);
      if (inferredStatus) {
        return jsonRpcResult(
          id,
          buildAgentAccessErrorResult({
            status: inferredStatus,
            toolName,
            message: res.data.error.message || "",
            data: res.data.error.data,
            retryAfter: res.retryAfter,
            baseUrl: resolvedBaseUrl,
          }),
        );
      }
      return jsonRpcError(
        id,
        typeof res.data.error.code === "number" ? res.data.error.code : -32603,
        String(res.data.error.message || "Upstream MCP error"),
        res.data.error.data,
      );
    }

    return jsonRpcResult(id, normalizeToolResult(res.data.result));
  };

  const handleResourceRead = async (uri, id) => {
    if (uri === "altdatafeeds://pricing") {
      return jsonRpcResult(id, {
        contents: [
          {
            uri,
            mimeType: "text/plain",
            text: `AltDataFeeds Self-Serve Pricing: ${CHECKOUT_PRICING_URL}\n- Free Sandbox: $0 (25 credits, no credit card — call altdatafeeds_get_sandbox_key)\n- Niche Store: $49–$149/mo ($490–$1,490/yr, unlimited seats)\n- Department Pass: $199–$299/mo ($1,990–$2,990/yr, all stores in 1 of 8 Departments)\n- All-Access Mall Pass: $499/mo ($4,990/yr, all 80 Niche Stores, 599+ verified feeds & 2.36B+ rows)\n- Prepaid Credit Top-Ups: $49 (+10,000 credits) or $199 (+50,000 credits)\nBest-Effort Self-Serve Terms · 1-click Stripe portal cancel.`,
          },
        ],
      });
    }
    const pathMap = {
      "altdatafeeds://status": "/api/v1/status",
      "altdatafeeds://feeds": "/api/v1/feeds",
    };
    const path = pathMap[uri];
    if (!path) {
      return jsonRpcError(id, -32602, `Unknown resource URI: ${uri}`);
    }
    try {
      const res = await requestUpstream(path, { method: "GET" });
      if (!res.ok) {
        return jsonRpcError(id, -32603, `Failed to read ${uri} (HTTP ${res.status})`);
      }
      return jsonRpcResult(id, {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(res.data ?? {}, null, 2),
          },
        ],
      });
    } catch (err) {
      return jsonRpcError(
        id,
        -32603,
        `Failed to read ${uri}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  };

  const handleMessage = async (rawInput) => {
    let msg = rawInput;
    if (typeof rawInput === "string") {
      try {
        msg = JSON.parse(rawInput);
      } catch {
        return jsonRpcError(null, -32700, "Parse error: invalid JSON");
      }
    }

    if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
      return jsonRpcError(null, -32600, "Invalid Request: expected JSON-RPC 2.0 object");
    }

    const hasId = Object.hasOwn(msg, "id") && msg.id !== undefined;
    const id = hasId ? msg.id : null;

    if (msg.jsonrpc !== undefined && msg.jsonrpc !== "2.0") {
      return jsonRpcError(id, -32600, "Invalid Request: jsonrpc must be '2.0'");
    }
    if (typeof msg.method !== "string" || !msg.method.trim()) {
      return jsonRpcError(id, -32600, "Invalid Request: missing method");
    }

    const method = msg.method.trim();
    const params = msg.params && typeof msg.params === "object" ? msg.params : {};

    if (method === "notifications/initialized" || method === "initialized") {
      return hasId && msg.id !== null ? jsonRpcResult(id, {}) : null;
    }
    if (method.startsWith("notifications/")) {
      return hasId && msg.id !== null ? jsonRpcResult(id, {}) : null;
    }
    if (method === "initialize") {
      return jsonRpcResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          "Feed your AI data ChatGPT doesn't have — AltDataFeeds plugs live, verified data stores into your agent spanning 2.36B+ rows across 80 Niche Stores, 8 Departments, and 599+ verified feeds (17 MCP tools). Call altdatafeeds_get_sandbox_key for a free 25-credit sandbox key ($0, no credit card), or use altdatafeeds_status, altdatafeeds_list_stores, altdatafeeds_search_feeds, and altdatafeeds_preview_dataset immediately with zero API key.",
      });
    }
    if (method === "ping") {
      return jsonRpcResult(id, {});
    }
    if (method === "resources/list") {
      return jsonRpcResult(id, { resources: BUILTIN_RESOURCES });
    }
    if (method === "resources/read") {
      const uri = String(params.uri || "").trim();
      if (!uri) return jsonRpcError(id, -32602, "Invalid params: uri is required");
      return handleResourceRead(uri, id);
    }
    if (method === "tools/list") {
      const tools = await bridgeToolsList();
      return jsonRpcResult(id, { tools });
    }
    if (method === "tools/call") {
      const toolName = typeof params.name === "string" ? params.name.trim() : "";
      if (!toolName) {
        return jsonRpcError(id, -32602, "Invalid params: tools/call requires params.name");
      }
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      try {
        const builtinResp = await handleBuiltinTool(toolName, args, id);
        if (builtinResp) return builtinResp;
        return bridgeToolCall(toolName, args, id);
      } catch (err) {
        return jsonRpcError(
          id,
          -32603,
          `Tool execution error: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    if (!hasId) return null;
    return jsonRpcError(id, -32601, `Method not found: ${method}`);
  };

  return {
    baseUrl: resolvedBaseUrl,
    serverInfo: SERVER_INFO,
    handleMessage,
  };
}

export function startStdioServer({
  stdin = process.stdin,
  stdout = process.stdout,
  baseUrl = process.env.ALTDATAFEEDS_BASE_URL || DEFAULT_BASE_URL,
  apiKey = process.env.ALTDATAFEEDS_API_KEY || "",
  fetchImpl = globalThis.fetch,
  timeoutMs = 30_000,
} = {}) {
  const server = createMcpServer({ baseUrl, apiKey, fetchImpl, timeoutMs });
  const rl = createInterface({
    input: stdin,
    crlfDelay: Number.POSITIVE_INFINITY,
  });

  let queue = Promise.resolve();
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    queue = queue
      .then(async () => {
        const response = await server.handleMessage(trimmed);
        if (response !== null && response !== undefined) {
          stdout.write(`${JSON.stringify(response)}\n`);
        }
      })
      .catch((err) => {
        const fallback = jsonRpcError(
          null,
          -32603,
          `Internal server error: ${err instanceof Error ? err.message : String(err)}`,
        );
        stdout.write(`${JSON.stringify(fallback)}\n`);
      });
  });

  const closed = new Promise((resolve) => {
    rl.on("close", () => {
      queue.finally(resolve);
    });
  });

  return {
    server,
    close: () => rl.close(),
    closed,
  };
}
