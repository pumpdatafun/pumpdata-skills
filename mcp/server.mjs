#!/usr/bin/env node
// pumpdata MCP server (stdio): every pump.fun trade, ever, as MCP tools.
//
// A thin stdio front for the hosted server at https://pumpdata.fun/mcp (streamable HTTP), for MCP clients that
// launch a local command instead of connecting to a URL. Each JSON-RPC message read from stdin (one per line) is
// POSTed to the hosted server, and its answer is written to stdout. The tools, their answers and their limits are
// the hosted server's; nothing is kept here. No dependencies (Node 18+).
//
// Environment:
//   PUMPDATA_API_KEY  optional: a free key from https://pumpdata.fun/keys (lifts the per-IP free allowance)
//   PUMPDATA_MCP_URL  optional: the server to forward to (default https://pumpdata.fun/mcp)

import { createInterface } from "node:readline";

const URL_ = process.env.PUMPDATA_MCP_URL || "https://pumpdata.fun/mcp";
const KEY = process.env.PUMPDATA_API_KEY || "";
const VERSION = "1.3.0";
let session = null;

const out = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
const fail = (id, message) => id !== undefined && id !== null && out({ jsonrpc: "2.0", id, error: { code: -32603, message } });

// The answer to one POST: plain JSON, or an event stream whose `data:` lines each carry a message.
function messages(type, text) {
  if (!text.trim()) return [];
  if (type.includes("text/event-stream")) {
    return text.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).filter(Boolean).map((l) => JSON.parse(l));
  }
  const j = JSON.parse(text);
  return Array.isArray(j) ? j : [j];
}

async function forward(line) {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return out({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } });
  }
  const headers = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    "user-agent": `pumpdata-mcp-stdio/${VERSION}`,
  };
  if (KEY) headers["x-api-key"] = KEY;
  if (session) headers["mcp-session-id"] = session;
  try {
    const res = await fetch(URL_, { method: "POST", headers, body: JSON.stringify(msg) });
    session = res.headers.get("mcp-session-id") || session;
    const text = await res.text();
    if (!res.ok && !text.trim()) return fail(msg.id, `pumpdata.fun answered ${res.status}`);
    for (const m of messages(res.headers.get("content-type") || "", text)) out(m);
  } catch (e) {
    fail(msg.id, `could not reach ${URL_}: ${e?.message || e}`);
  }
}

// Keep stdout's order the same as stdin's: one message at a time.
let chain = Promise.resolve();
createInterface({ input: process.stdin }).on("line", (line) => {
  if (line.trim()) chain = chain.then(() => forward(line));
});
