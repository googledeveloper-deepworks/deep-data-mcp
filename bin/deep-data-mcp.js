#!/usr/bin/env node
// DEEP Data MCP stdio bridge (MIT).
// Reads newline-delimited JSON-RPC messages from stdin, forwards each one to the
// remote Streamable HTTP endpoint, and writes JSON-RPC responses to stdout.
// No dependencies. No API key is required; set DEEP_DATA_API_KEY for higher limits.

import readline from "node:readline";

const ENDPOINT = process.env.DEEP_DATA_MCP_URL || "https://data.wearedeepworks.com/mcp";
const API_KEY = (process.env.DEEP_DATA_API_KEY || "").trim();
const VERSION = "1.0.0";

let sessionId = null;
let protocolVersion = null;

function write(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function log(...args) {
  process.stderr.write("[deep-data-mcp] " + args.join(" ") + "\n");
}

function parseSse(text) {
  const messages = [];
  for (const block of text.split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data) continue;
    try {
      messages.push(JSON.parse(data));
    } catch {
      // Ignore non-JSON events.
    }
  }
  return messages;
}

async function forward(message) {
  const headers = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    "user-agent": `deep-data-mcp-bridge/${VERSION}`,
  };
  if (API_KEY) headers.authorization = `Bearer ${API_KEY}`;
  if (sessionId) headers["mcp-session-id"] = sessionId;
  if (protocolVersion) headers["mcp-protocol-version"] = protocolVersion;

  const isRequest = message && typeof message === "object" && message.id !== undefined && message.id !== null;
  let response;
  try {
    response = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify(message) });
  } catch (error) {
    if (isRequest) {
      write({ jsonrpc: "2.0", id: message.id, error: { code: -32603, message: `Could not reach ${ENDPOINT}: ${error?.message || error}` } });
    } else {
      log("network error:", error?.message || error);
    }
    return;
  }

  const sid = response.headers.get("mcp-session-id");
  if (sid) sessionId = sid;

  if (response.status === 202 || response.status === 204) return;

  const text = await response.text();
  const type = response.headers.get("content-type") || "";
  let payloads = [];
  if (type.includes("text/event-stream")) {
    payloads = parseSse(text);
  } else if (text.trim()) {
    try {
      const parsed = JSON.parse(text);
      payloads = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      payloads = [];
    }
  }

  if (response.status === 429) {
    const hint = payloads[0]?.error?.message || "Rate limit reached. Get a free API key at https://data.wearedeepworks.com/signup";
    log(hint);
  }

  if (payloads.length === 0) {
    if (isRequest && !response.ok) {
      write({ jsonrpc: "2.0", id: message.id, error: { code: -32603, message: `DEEP Data MCP returned HTTP ${response.status}` } });
    }
    return;
  }

  for (const payload of payloads) {
    if (payload?.result?.protocolVersion) protocolVersion = payload.result.protocolVersion;
    // Plain HTTP error bodies (not JSON-RPC) are wrapped so the client sees an error.
    if (isRequest && payload && payload.jsonrpc !== "2.0") {
      write({ jsonrpc: "2.0", id: message.id, error: { code: -32603, message: `DEEP Data MCP returned HTTP ${response.status}`, data: payload } });
      continue;
    }
    write(payload);
  }
}

let chain = Promise.resolve();
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let message;
  try {
    message = JSON.parse(trimmed);
  } catch {
    write({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  // Keep responses in request order.
  chain = chain.then(() => forward(message)).catch((error) => log("error:", error?.message || error));
});
rl.on("close", () => {
  chain.finally(() => process.exit(0));
});
