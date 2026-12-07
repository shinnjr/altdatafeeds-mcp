import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  BUILTIN_RESOURCES,
  BUILTIN_TOOLS,
  CHECKOUT_PRICING_URL,
  createMcpServer,
  MCP_QUOTA_PRICING_URL,
} from "../src/server.mjs";

const PKG_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BIN_PATH = join(PKG_DIR, "bin", "altdatafeeds-mcp.mjs");

async function startMockApiServer() {
  const seenRequests = [];
  let mode = "ok";

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const rawBody = Buffer.concat(chunks).toString("utf8");
    let jsonBody = null;
    try {
      jsonBody = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      jsonBody = null;
    }
    seenRequests.push({
      method: req.method,
      pathname: url.pathname,
      search: url.search,
      authorization: req.headers.authorization || "",
      body: jsonBody,
    });

    const sendJson = (status, payload, extraHeaders = {}) => {
      const body = JSON.stringify(payload);
      res.writeHead(status, { "content-type": "application/json", ...extraHeaders });
      res.end(body);
    };

    if (req.method === "GET" && url.pathname === "/api/v1/status") {
      return sendJson(200, {
        ok: true,
        vaults_online: 24,
        vaults_total: 24,
        sync_summary: { success_rate_pct: 100 },
      });
    }

    if (req.method === "POST" && url.pathname === "/api/v1/sandbox-key") {
      if (mode === "sandbox_429") {
        return sendJson(
          429,
          { error: "sandbox_ip_rate_limit", message: "Max 3 sandbox keys per IP." },
          { "retry-after": "3600" },
        );
      }
      return sendJson(201, {
        ok: true,
        api_key: "adf_sbx_mock_25_credits",
        store_slug: jsonBody?.store_slug || "*",
        credits_total: 25,
        max_rows_per_call: 5,
        bulk_export_allowed: false,
      });
    }

    if (req.method === "GET" && url.pathname === "/api/v1/feeds") {
      return sendJson(200, {
        ok: true,
        vendor: "AltDataFeeds",
        stores_count: 3,
        datasets_count: 493,
        stores: [
          {
            slug: "energy-commodities",
            pillar: "physical",
            brand: "Power, Water & Energy Sites",
            shortLabel: "Power & Energy",
            tagline: "EIA retiring power plants, substations, and PFAS water utilities.",
            seasonalPassUsd: 599,
            productCount: 12,
            totalCompiledRows: 45000,
            productSlugs: ["us-stranded-power-brownfields-bess-dc-sites"],
            url: "/stores/energy-commodities",
          },
          {
            slug: "stocks",
            pillar: "markets",
            brand: "Public Equities & Filings",
            shortLabel: "SEC & Equities",
            tagline: "SEC Form D, 8-K, insider trades, and PIT fundamentals.",
            seasonalPassUsd: 299,
            productCount: 18,
            totalCompiledRows: 220000,
            productSlugs: ["sec-form-d-private-offerings"],
            url: "/stores/stocks",
          },
          {
            slug: "municipal-civic-intelligence",
            pillar: "civic-govcon",
            brand: "US Municipal Civic Intelligence",
            shortLabel: "Civic Panopticon",
            tagline: "Civic planning_zoning agendas, permits, and 5yr historical archive backdata.",
            seasonalPassUsd: 149,
            productCount: 14,
            totalCompiledRows: 180000,
            productSlugs: ["civic-planning-zoning-agendas", "nfl-5yr-historical-backdata"],
            url: "/stores/municipal-civic-intelligence",
          },
        ],
      });
    }

    if (req.method === "GET" && url.pathname === "/api/v1/stores/energy-commodities") {
      return sendJson(200, {
        ok: true,
        store: { slug: "energy-commodities", brand: "Power, Water & Energy Sites" },
        products: [
          {
            slug: "us-stranded-power-brownfields-bess-dc-sites",
            title: "US Stranded Power Brownfields & BESS Sites",
            domain: "energy-commodities",
            description: "Retiring EIA-860M generators near high-voltage substations.",
            row_count: 1000,
          },
        ],
      });
    }

    if (
      req.method === "GET" &&
      url.pathname === "/api/v1/products/us-stranded-power-brownfields-bess-dc-sites/preview"
    ) {
      if (mode === "rest_402") {
        return sendJson(402, {
          error: "payment_required",
          message: "Active subscription API key required.",
        });
      }
      if (mode === "rest_429") {
        return sendJson(
          429,
          {
            error: "quota_exceeded",
            message: "Rate limit reached.",
            pricing_url: "/pricing?store=energy-commodities",
          },
          { "retry-after": "30" },
        );
      }
      const q = url.searchParams.get("q") || "";
      return sendJson(200, {
        product: "us-stranded-power-brownfields-bess-dc-sites",
        previewOnly: true,
        query: q,
        totalMatched: 1,
        rows: [{ plant_name: "Comanche", state: "CO", nameplate_mw: 325 }],
      });
    }

    if (req.method === "POST" && url.pathname === "/api/v1/mcp") {
      const rpcMethod = jsonBody?.method;
      const rpcId = jsonBody?.id ?? null;
      if (rpcMethod === "tools/list") {
        return sendJson(200, {
          jsonrpc: "2.0",
          id: rpcId,
          result: {
            tools: [
              {
                name: "list_stores",
                description: "List live published data stores on AltDataFeeds.",
                inputSchema: { type: "object", properties: {} },
              },
              {
                name: "quant_ownership_facility_spine",
                description: "Resolve ticker, CIK, LEI across physical plants and filings.",
                inputSchema: { type: "object", properties: { q: { type: "string" } } },
              },
            ],
          },
        });
      }

      if (rpcMethod === "tools/call") {
        const toolName = jsonBody?.params?.name;
        if (mode === "http_402" || toolName === "trigger_http_402") {
          return sendJson(402, {
            authorized: false,
            status: 402,
            error: "payment_required",
            message: "Active subscription API key or HTTP 402 pass token required.",
            pricing_url: "http://127.0.0.1/#pricing",
          });
        }
        if (mode === "http_429" || toolName === "trigger_http_429") {
          return sendJson(
            429,
            {
              authorized: false,
              status: 429,
              error: "quota_exceeded",
              message: "Monthly API quota exceeded (1000/1000).",
            },
            { "retry-after": "45" },
          );
        }
        if (toolName === "trigger_rpc_402") {
          return sendJson(200, {
            jsonrpc: "2.0",
            id: rpcId,
            error: { code: -32001, message: "402: payment_required" },
          });
        }
        if (toolName === "trigger_rpc_429") {
          return sendJson(200, {
            jsonrpc: "2.0",
            id: rpcId,
            error: { code: -32001, message: "429: Monthly API quota exceeded (3/3)." },
          });
        }
        if (toolName === "unknown_remote_tool") {
          return sendJson(200, {
            jsonrpc: "2.0",
            id: rpcId,
            error: { code: -32601, message: "Unknown MCP tool: unknown_remote_tool" },
          });
        }
        return sendJson(200, {
          jsonrpc: "2.0",
          id: rpcId,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  ok: true,
                  tool: toolName,
                  args: jsonBody?.params?.arguments || {},
                }),
              },
            ],
            ok: true,
          },
        });
      }
    }

    return sendJson(404, { error: "not_found", path: url.pathname });
  });

  await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  const address = server.address();
  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    seenRequests,
    setMode: (nextMode) => {
      mode = nextMode;
    },
    close: () => new Promise((resolveClose) => server.close(resolveClose)),
  };
}

test("MCP lifecycle, JSON-RPC error codes, resources, and local discovery tools", async () => {
  const mock = await startMockApiServer();
  try {
    const server = createMcpServer({
      baseUrl: mock.baseUrl,
      apiKey: "adf_live_secret_token",
    });

    // 1. initialize
    const initResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2024-11-05" },
    });
    assert.equal(initResp.jsonrpc, "2.0");
    assert.equal(initResp.id, 1);
    assert.equal(initResp.result.protocolVersion, "2024-11-05");
    assert.equal(initResp.result.serverInfo.name, "@altdatafeeds/mcp");

    // 2. notifications/initialized (both notification without id & request with id)
    const notifNoId = await server.handleMessage({
      jsonrpc: "2.0",
      method: "notifications/initialized",
    });
    assert.equal(notifNoId, null);

    const notifWithId = await server.handleMessage({
      jsonrpc: "2.0",
      id: 2,
      method: "notifications/initialized",
    });
    assert.deepEqual(notifWithId, { jsonrpc: "2.0", id: 2, result: {} });

    // 3. ping & resources/list & resources/read
    const pingResp = await server.handleMessage({ jsonrpc: "2.0", id: 3, method: "ping" });
    assert.deepEqual(pingResp, { jsonrpc: "2.0", id: 3, result: {} });

    const resList = await server.handleMessage({ jsonrpc: "2.0", id: 4, method: "resources/list" });
    assert.equal(resList.result.resources.length, BUILTIN_RESOURCES.length);

    const resRead = await server.handleMessage({
      jsonrpc: "2.0",
      id: 5,
      method: "resources/read",
      params: { uri: "altdatafeeds://pricing" },
    });
    assert.match(resRead.result.contents[0].text, /https:\/\/altdatafeeds\.com\/pricing/);

    // 4. Malformed JSON & invalid/unknown methods
    const parseErr = await server.handleMessage("{not valid json");
    assert.equal(parseErr.error.code, -32700);
    assert.equal(parseErr.id, null);

    const invalidReq = await server.handleMessage(JSON.stringify([1, 2, 3]));
    assert.equal(invalidReq.error.code, -32600);

    const unknownMethod = await server.handleMessage({
      jsonrpc: "2.0",
      id: 6,
      method: "prompts/bogus",
    });
    assert.equal(unknownMethod.error.code, -32601);

    const missingToolName = await server.handleMessage({
      jsonrpc: "2.0",
      id: 7,
      method: "tools/call",
      params: {},
    });
    assert.equal(missingToolName.error.code, -32602);

    // 5. tools/list merges builtin tools + bridged /api/v1/mcp tools with Bearer header
    const listResp = await server.handleMessage({ jsonrpc: "2.0", id: 8, method: "tools/list" });
    const toolNames = listResp.result.tools.map((t) => t.name);
    for (const builtin of BUILTIN_TOOLS) {
      assert.ok(toolNames.includes(builtin.name), `missing builtin tool ${builtin.name}`);
    }
    assert.ok(toolNames.includes("list_stores"));
    assert.ok(toolNames.includes("quant_ownership_facility_spine"));

    const mcpListReq = mock.seenRequests.find(
      (r) => r.pathname === "/api/v1/mcp" && r.body?.method === "tools/list",
    );
    assert.equal(mcpListReq.authorization, "Bearer adf_live_secret_token");

    // 6. Local discovery tools hit REST endpoints cleanly
    const statusResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 9,
      method: "tools/call",
      params: { name: "altdatafeeds_status", arguments: {} },
    });
    const statusData = JSON.parse(statusResp.result.content[0].text);
    assert.equal(statusData.ok, true);
    assert.equal(statusData.vaults_online, 24);

    const storesResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 10,
      method: "tools/call",
      params: { name: "altdatafeeds_list_stores", arguments: { pillar: "physical" } },
    });
    const storesData = JSON.parse(storesResp.result.content[0].text);
    assert.equal(storesData.stores_count, 1);
    assert.equal(storesData.stores[0].slug, "energy-commodities");

    const singleStoreResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 101,
      method: "tools/call",
      params: {
        name: "altdatafeeds_list_stores",
        arguments: { store_slug: "energy-commodities" },
      },
    });
    const singleStoreData = JSON.parse(singleStoreResp.result.content[0].text);
    assert.equal(singleStoreData.store.slug, "energy-commodities");
    assert.equal(singleStoreData.products.length, 1);

    const searchResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 11,
      method: "tools/call",
      params: { name: "altdatafeeds_search_feeds", arguments: { q: "sec" } },
    });
    const searchData = JSON.parse(searchResp.result.content[0].text);
    assert.equal(searchData.stores_matched, 1);
    assert.equal(searchData.stores[0].slug, "stocks");
    assert.equal(searchData.datasets[0].slug, "sec-form-d-private-offerings");

    const storeSearchResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 111,
      method: "tools/call",
      params: {
        name: "altdatafeeds_search_feeds",
        arguments: { store_slug: "energy-commodities", q: "bess" },
      },
    });
    const storeSearchData = JSON.parse(storeSearchResp.result.content[0].text);
    assert.equal(storeSearchData.products_matched, 1);

    const missingSlugPreview = await server.handleMessage({
      jsonrpc: "2.0",
      id: 112,
      method: "tools/call",
      params: { name: "altdatafeeds_preview_dataset", arguments: {} },
    });
    assert.equal(missingSlugPreview.error.code, -32602);

    const previewResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: {
        name: "altdatafeeds_preview_dataset",
        arguments: { slug: "us-stranded-power-brownfields-bess-dc-sites", q: "Comanche" },
      },
    });
    const previewData = JSON.parse(previewResp.result.content[0].text);
    assert.equal(previewData.previewOnly, true);
    assert.equal(previewData.query, "Comanche");
    assert.equal(previewData.rows[0].plant_name, "Comanche");
  } finally {
    await mock.close();
  }
});

test("MCP remote tools/call bridging + 402/429 agent-readable error translation", async () => {
  const mock = await startMockApiServer();
  try {
    const server = createMcpServer({
      baseUrl: mock.baseUrl,
      apiKey: "adf_live_bridge_key",
    });

    // 1. Authorized bridged tool call passes Authorization: Bearer
    const okBridge = await server.handleMessage({
      jsonrpc: "2.0",
      id: 20,
      method: "tools/call",
      params: {
        name: "quant_ownership_facility_spine",
        arguments: { q: "Boeing", limit: 3 },
      },
    });
    const okParsed = JSON.parse(okBridge.result.content[0].text);
    assert.equal(okParsed.ok, true);
    assert.equal(okParsed.tool, "quant_ownership_facility_spine");
    const lastCall = mock.seenRequests.at(-1);
    assert.equal(lastCall.authorization, "Bearer adf_live_bridge_key");

    // 2. HTTP 402 & JSON-RPC -32001 402 translate to agent-readable text with self-serve mcp_quota checkout URL
    for (const toolName of ["trigger_http_402", "trigger_rpc_402"]) {
      const resp402 = await server.handleMessage({
        jsonrpc: "2.0",
        id: 21,
        method: "tools/call",
        params: { name: toolName, arguments: {} },
      });
      assert.equal(resp402.error, undefined);
      assert.equal(resp402.result.isError, true);
      assert.match(resp402.result.content[0].text, /402/);
      assert.ok(resp402.result.content[0].text.includes(CHECKOUT_PRICING_URL));
      assert.ok(resp402.result.content[0].text.includes(MCP_QUOTA_PRICING_URL));
    }

    // 3. HTTP 429 & JSON-RPC -32001 429 translate cleanly with Retry-After and self-serve mcp_quota checkout URL
    for (const toolName of ["trigger_http_429", "trigger_rpc_429"]) {
      const resp429 = await server.handleMessage({
        jsonrpc: "2.0",
        id: 22,
        method: "tools/call",
        params: { name: toolName, arguments: {} },
      });
      assert.equal(resp429.error, undefined);
      assert.equal(resp429.result.isError, true);
      assert.match(resp429.result.content[0].text, /429/);
      assert.ok(resp429.result.content[0].text.includes(CHECKOUT_PRICING_URL));
      assert.ok(resp429.result.content[0].text.includes(MCP_QUOTA_PRICING_URL));
    }

    // 4. Local REST 402/429 and sandbox 429 also translate cleanly with mcp_quota & resolved pricing_url
    mock.setMode("rest_402");
    const rest402 = await server.handleMessage({
      jsonrpc: "2.0",
      id: 23,
      method: "tools/call",
      params: {
        name: "altdatafeeds_preview_dataset",
        arguments: { slug: "us-stranded-power-brownfields-bess-dc-sites" },
      },
    });
    assert.equal(rest402.result.isError, true);
    assert.ok(rest402.result.content[0].text.includes(CHECKOUT_PRICING_URL));
    assert.ok(rest402.result.content[0].text.includes(MCP_QUOTA_PRICING_URL));

    mock.setMode("rest_429");
    const rest429 = await server.handleMessage({
      jsonrpc: "2.0",
      id: 231,
      method: "tools/call",
      params: {
        name: "altdatafeeds_preview_dataset",
        arguments: { slug: "us-stranded-power-brownfields-bess-dc-sites" },
      },
    });
    assert.equal(rest429.result.isError, true);
    assert.ok(rest429.result.content[0].text.includes(MCP_QUOTA_PRICING_URL));
    assert.ok(
      rest429.result.content[0].text.includes(`${mock.baseUrl}/pricing?store=energy-commodities`),
    );

    mock.setMode("sandbox_429");
    const sbx429 = await server.handleMessage({
      jsonrpc: "2.0",
      id: 232,
      method: "tools/call",
      params: { name: "altdatafeeds_get_sandbox_key", arguments: {} },
    });
    assert.equal(sbx429.result.isError, true);
    assert.match(sbx429.result.content[0].text, /429/);
    assert.ok(sbx429.result.content[0].text.includes(MCP_QUOTA_PRICING_URL));

    mock.setMode("ok");
    // 5. Unknown remote tool preserves JSON-RPC -32601 error
    const unknownTool = await server.handleMessage({
      jsonrpc: "2.0",
      id: 24,
      method: "tools/call",
      params: { name: "unknown_remote_tool", arguments: {} },
    });
    assert.equal(unknownTool.error.code, -32601);
  } finally {
    await mock.close();
  }
});

test("MCP graceful tools/list degradation when remote /api/v1/mcp is offline", async () => {
  const server = createMcpServer({
    baseUrl: "http://127.0.0.1:1",
    fetchImpl: async () => {
      throw new Error("ECONNREFUSED");
    },
  });
  const resp = await server.handleMessage({ jsonrpc: "2.0", id: 30, method: "tools/list" });
  assert.equal(resp.result.tools.length, BUILTIN_TOOLS.length);
  assert.deepEqual(
    resp.result.tools.map((t) => t.name),
    BUILTIN_TOOLS.map((t) => t.name),
  );
});

test("bin/altdatafeeds-mcp.mjs stdio child process end-to-end", async () => {
  const mock = await startMockApiServer();
  try {
    const child = spawn(process.execPath, [BIN_PATH], {
      env: {
        ...process.env,
        ALTDATAFEEDS_BASE_URL: mock.baseUrl,
        ALTDATAFEEDS_API_KEY: "adf_live_stdio_e2e",
      },
      stdio: ["pipe", "pipe", "pipe"],
    });

    const lines = [];
    let stderrText = "";
    child.stderr.on("data", (d) => {
      stderrText += d.toString("utf8");
    });
    let buffer = "";
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const parts = buffer.split("\n");
      buffer = parts.pop() || "";
      for (const p of parts) {
        if (p.trim()) lines.push(JSON.parse(p));
      }
    });

    const stdinPayload = [
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "ping" }),
      JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "altdatafeeds_status", arguments: {} },
      }),
      "{broken-json",
    ].join("\n");
    child.stdin.write(`${stdinPayload}\n`);
    child.stdin.end();

    const exitCode = await new Promise((resolveExit) => {
      child.on("close", resolveExit);
    });
    assert.equal(exitCode, 0, `unexpected stderr: ${stderrText}`);
    assert.equal(lines.length, 4);
    assert.equal(lines[0].id, 1);
    assert.equal(lines[0].result.serverInfo.name, "@altdatafeeds/mcp");
    assert.equal(lines[1].id, 2);
    assert.deepEqual(lines[1].result, {});
    assert.equal(lines[2].id, 3);
    assert.equal(JSON.parse(lines[2].result.content[0].text).vaults_online, 24);
    assert.equal(lines[3].error.code, -32700);
  } finally {
    await mock.close();
  }
});

test("MCP 17-tool annotations, live 2.36B+/80/599+ instructions, sandbox key, civic & 5yr tools", async () => {
  assert.equal(BUILTIN_TOOLS.length, 17, "must expose all 17 builtin MCP tools");
  for (const tool of BUILTIN_TOOLS) {
    assert.ok(tool.annotations, `tool ${tool.name} missing MCP annotations`);
    if (tool.name === "altdatafeeds_get_sandbox_key") {
      assert.deepEqual(tool.annotations, {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      });
    } else {
      assert.deepEqual(
        tool.annotations,
        {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
        },
        `unexpected annotations on ${tool.name}`,
      );
    }
  }

  const mock = await startMockApiServer();
  try {
    const server = createMcpServer({ baseUrl: mock.baseUrl });
    const initResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 50,
      method: "initialize",
      params: { protocolVersion: "2024-11-05" },
    });
    const instr = initResp.result.instructions;
    assert.match(instr, /Feed your AI data ChatGPT doesn't have/i);
    assert.match(instr, /2\.36B\+ rows/);
    assert.match(instr, /80 Niche Stores/);
    assert.match(instr, /8 Departments/);
    assert.match(instr, /599\+ verified feeds/);
    assert.match(instr, /17 MCP tools/);
    assert.doesNotMatch(instr, /750M\+|2\.34B\+|18 verticals|347\+ datasets|629M/);

    const sbxResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 51,
      method: "tools/call",
      params: {
        name: "altdatafeeds_get_sandbox_key",
        arguments: { store_slug: "real-estate" },
      },
    });
    const sbxData = JSON.parse(sbxResp.result.content[0].text);
    assert.equal(sbxData.ok, true);
    assert.equal(sbxData.api_key, "adf_sbx_mock_25_credits");
    assert.equal(sbxData.store_slug, "real-estate");
    assert.equal(sbxData.credits_total, 25);

    const civicResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 52,
      method: "tools/call",
      params: {
        name: "altdatafeeds_civic_search",
        arguments: { vein: "planning_zoning", q: "agendas" },
      },
    });
    const civicData = JSON.parse(civicResp.result.content[0].text);
    assert.equal(civicData.ok, true);
    assert.ok(civicData.stores_matched >= 1);

    const backdataResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 53,
      method: "tools/call",
      params: { name: "altdatafeeds_historic_5yr_backdata", arguments: { q: "nfl" } },
    });
    const backdata = JSON.parse(backdataResp.result.content[0].text);
    assert.equal(backdata.ok, true);
    assert.ok(backdata.datasets.some((d) => d.slug === "nfl-5yr-historical-backdata"));

    const pitResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 54,
      method: "tools/call",
      params: {
        name: "altdatafeeds_quant_pit_signals",
        arguments: { ticker: "LMT", as_of: "2025-06-30" },
      },
    });
    assert.equal(JSON.parse(pitResp.result.content[0].text).tool, "quant_pit_signals");

    const batchResp = await server.handleMessage({
      jsonrpc: "2.0",
      id: 55,
      method: "tools/call",
      params: {
        name: "altdatafeeds_quant_portfolio_batch_screen",
        arguments: { tickers: ["XOM", "LMT"] },
      },
    });
    assert.equal(JSON.parse(batchResp.result.content[0].text).tool, "quant_portfolio_batch_screen");
  } finally {
    await mock.close();
  }
});

test("Registry manifests (package.json, server.json, smithery.yaml, glama.json, LICENSE, README) integrity & firewall", () => {
  const pkg = JSON.parse(readFileSync(join(PKG_DIR, "package.json"), "utf8"));
  assert.equal(pkg.name, "@altdatafeeds/mcp");
  assert.equal(pkg.mcpName, "io.github.shinnjr/altdatafeeds");
  assert.deepEqual(pkg.publishConfig, { access: "public" });
  assert.equal(pkg.homepage, "https://github.com/shinnjr/altdatafeeds-mcp");
  assert.equal(pkg.repository.url, "https://github.com/shinnjr/altdatafeeds-mcp.git");
  assert.equal(pkg.bugs.url, "https://github.com/shinnjr/altdatafeeds-mcp/issues");

  const serverJson = JSON.parse(readFileSync(join(PKG_DIR, "server.json"), "utf8"));
  assert.equal(
    serverJson.$schema,
    "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  );
  assert.equal(serverJson.name, "io.github.shinnjr/altdatafeeds");
  assert.ok(serverJson.description.length > 0 && serverJson.description.length <= 100);
  assert.equal(serverJson.repository.url, "https://github.com/shinnjr/altdatafeeds-mcp");
  assert.equal(serverJson.remotes[0].type, "streamable-http");
  assert.equal(serverJson.remotes[0].url, "https://altdatafeeds.com/mcp");
  assert.equal(serverJson.packages[0].registryType, "npm");
  assert.equal(serverJson.packages[0].identifier, "@altdatafeeds/mcp");
  assert.equal(serverJson.packages[0].version, "1.0.0");
  assert.ok(Array.isArray(serverJson.icons) && serverJson.icons.length >= 2);
  assert.equal(serverJson.icons[0].src, "https://altdatafeeds.com/icon-64.png");
  assert.equal(serverJson.icons[1].src, "https://altdatafeeds.com/icon-512.png");

  const glamaJson = JSON.parse(readFileSync(join(PKG_DIR, "glama.json"), "utf8"));
  assert.equal(glamaJson.$schema, "https://glama.ai/mcp/schemas/server.json");
  assert.deepEqual(glamaJson.maintainers, ["shinnjr"]);

  const smitheryYaml = readFileSync(join(PKG_DIR, "smithery.yaml"), "utf8");
  assert.match(smitheryYaml, /startCommand:/);
  assert.match(smitheryYaml, /type:\s*stdio/);
  assert.match(smitheryYaml, /ALTDATAFEEDS_API_KEY/);

  const license = readFileSync(join(PKG_DIR, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);

  const readme = readFileSync(join(PKG_DIR, "README.md"), "utf8");
  assert.match(
    readme,
    /claude mcp add --transport http altdatafeeds https:\/\/altdatafeeds\.com\/mcp/,
  );
  assert.match(readme, /npx -y @altdatafeeds\/mcp/);
  assert.match(readme, /altdatafeeds_get_sandbox_key/);
  assert.match(readme, /altdatafeeds_civic_search/);
  assert.match(readme, /altdatafeeds_historic_5yr_backdata/);
  assert.match(readme, /altdatafeeds_quant_pit_signals/);
  assert.match(readme, /altdatafeeds_quant_portfolio_batch_screen/);
  assert.match(readme, /altdatafeeds\.com/);
  assert.match(readme, /2\.38B\+/);
  assert.match(readme, /90 Niche Stores/);
  assert.match(readme, /782\+/);
  assert.match(readme, /OAuth 2\.1/);
  assert.match(readme, /glama\.ai\/mcp\/servers\/@shinnjr\/altdatafeeds-mcp/);
  assert.match(readme, /17 MCP tools/);
  assert.match(readme, /MIT — Copyright © 2026 AltDataFeeds/);
  assert.doesNotMatch(readme, /750M\+|2\.34B\+|18 verticals|347\+ datasets|629M/);
});
