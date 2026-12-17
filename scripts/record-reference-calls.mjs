#!/usr/bin/env node
// Record real calls to the hosted SSTIM Reference MCP endpoint for the product
// showcase (src/routes/ecosystem/showcase/, ADR 0075).
//
// The showcase shows what an AI assistant receives when it asks SSTIM
// Reference about a product's techniques. A browser cannot make that call
// itself (the endpoint answers no CORS preflight), so the page shows these
// recorded exchanges, labelled with the day they were made, beside a live
// lookup it can make: the public Concept Reference API the endpoint reads.
//
// Nothing here is edited by hand. Re-run it when a release changes what the
// endpoint answers:
//
//   node scripts/record-reference-calls.mjs
//
// The client calls itself `sstim-showcase-recorder`, so the endpoint's usage
// read-out counts these as SSTIM's own calls (ADR 0069, clients `sstim-*`).

import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = resolve(ROOT, 'src/ui/ecosystem/recordedReferenceCalls.json')
const ENDPOINT = 'https://sstim-mcp.netlify.app/mcp'

// Each call answers one showcase question. Keep ids stable: the page looks
// them up by id.
export const CALLS = [
  { id: 'search-binaural', tool: 'sstim_search_concepts', arguments: { query: 'binaural beats', limit: 3 } },
  { id: 'search-isochronic', tool: 'sstim_search_concepts', arguments: { query: 'isochronic', limit: 3 } },
  { id: 'search-breathing-cue', tool: 'sstim_search_concepts', arguments: { query: 'respiratory cue', limit: 3 } },
  // Directory search (ADR 0076): the product by name, and a question about the field.
  { id: 'directory-product', tool: 'sstim_search_directory', arguments: { query: 'BioSynCare', limit: 5 } },
  { id: 'directory-40hz', tool: 'sstim_search_directory', arguments: { query: '40 Hz light sound', limit: 5 } },
]

// The endpoint's usage counts name a client by its User-Agent, and leave
// sstim-* out of their summaries as SSTIM's own calls (ADR 0069, 0071). The
// MCP clientInfo below is not what they read.
const USER_AGENT = 'sstim-showcase-recorder/1'

async function rpc(id, method, params) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'User-Agent': USER_AGENT },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error(`${method}: HTTP ${response.status}`)
  const text = await response.text()
  // Streamable HTTP may answer as one SSE event; take its JSON.
  const json = text.trimStart().startsWith('{') ? text : text.split('\n').find(line => line.startsWith('data:'))?.slice(5)
  const message = JSON.parse(json)
  if (message.error) throw new Error(`${method}: ${message.error.message}`)
  return message.result
}

/** Keep what a reader needs to see; drop detail URLs that change per build. */
function summarize(tool, structured) {
  if (tool === 'sstim_search_directory') {
    return {
      totalMatches: structured.total,
      matched: structured.matched,
      listingChecked: structured.listingChecked,
      notice: structured.notice,
      results: (structured.items ?? []).map(({ name, kind, source, entry, record }) => ({
        name, kind, source, entry, record: record ? { iri: record.iri, profile: record.profile } : null,
      })),
    }
  }
  return {
    release: structured.release,
    query: structured.query,
    totalMatches: structured.totalMatches,
    results: (structured.results ?? []).map(({ curie, label, kind, definition }) => ({ curie, label, kind, definition })),
  }
}

async function main() {
  const init = await rpc(1, 'initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'sstim-showcase-recorder', version: '1' },
  })
  const calls = []
  for (const [index, call] of CALLS.entries()) {
    const result = await rpc(10 + index, 'tools/call', { name: call.tool, arguments: call.arguments })
    if (result.isError) throw new Error(`${call.id}: the tool reported an error`)
    calls.push({ ...call, response: summarize(call.tool, result.structuredContent) })
  }
  const record = {
    endpoint: ENDPOINT,
    server: init.serverInfo,
    recorded: new Date().toISOString().slice(0, 10),
    calls,
  }
  writeFileSync(OUTPUT, `${JSON.stringify(record, null, 2)}\n`)
  console.log(`recorded ${calls.length} calls to ${init.serverInfo.name} ${init.serverInfo.version} → ${OUTPUT}`)
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
