#!/usr/bin/env node

import { DEFAULT_BASE_URL, SERVER_INFO, startStdioServer } from "../src/server.mjs";

function parseArgs(argv) {
  const opts = {
    baseUrl: process.env.ALTDATAFEEDS_BASE_URL || DEFAULT_BASE_URL,
    apiKey: process.env.ALTDATAFEEDS_API_KEY || "",
    help: false,
    version: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "-v" || arg === "--version") {
      opts.version = true;
    } else if (arg === "--base-url" && i + 1 < argv.length) {
      opts.baseUrl = argv[++i];
    } else if (arg.startsWith("--base-url=")) {
      opts.baseUrl = arg.slice("--base-url=".length);
    } else if (arg === "--api-key" && i + 1 < argv.length) {
      opts.apiKey = argv[++i];
    } else if (arg.startsWith("--api-key=")) {
      opts.apiKey = arg.slice("--api-key=".length);
    }
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));

if (opts.version) {
  process.stdout.write(`${SERVER_INFO.version}\n`);
  process.exit(0);
}

if (opts.help) {
  const helpLines = [
    `${SERVER_INFO.name} v${SERVER_INFO.version}`,
    "Official AltDataFeeds MCP stdio server (zero-dependency Node >= 20).",
    "",
    "Usage:",
    "  npx -y github:shinnjr/altdatafeeds-mcp [--base-url https://altdatafeeds.com] [--api-key <key>]",
    "",
    "Hosted zero-install MCP (Streamable HTTP):",
    "  claude mcp add --transport http altdatafeeds https://altdatafeeds.com/mcp",
    "",
    "Environment:",
    "  ALTDATAFEEDS_BASE_URL   API origin (default: https://altdatafeeds.com)",
    "  ALTDATAFEEDS_API_KEY    Optional Bearer key for paid datasets & quant tools",
    "",
    "Zero-key discovery tools work immediately without an API key.",
    "Unlock paid feeds or credit top-ups at https://altdatafeeds.com/pricing?source=mcp_quota",
  ].join("\n");
  process.stdout.write(`${helpLines}\n`);
  process.exit(0);
}

const stdio = startStdioServer({
  baseUrl: opts.baseUrl,
  apiKey: opts.apiKey,
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    stdio.close();
  });
}

await stdio.closed;
