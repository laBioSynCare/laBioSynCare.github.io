#!/usr/bin/env node
// Run on a GitHub-hosted runner after the Netlify site is deployed.
// Tests the actual remote HTTP endpoint, not an in-process handler.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const url = process.env.SSTIM_MCP_ENDPOINT || 'https://sstim-mcp.netlify.app/mcp'
// The usage counts (ADR 0069) name a client by its User-Agent; sstim-* marks our own checks.
const userAgent = 'sstim-live-smoke/1.0'
const headers = {
  accept: 'application/json, text/event-stream',
  'content-type': 'application/json',
  'mcp-protocol-version': '2025-11-25',
  'user-agent': userAgent,
}
async function invoke(method, params, id) {
  const response = await fetch(url, {
    method: 'POST',
    headers,
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  })
  assert.equal(response.status, 200, method + ' returned HTTP ' + response.status)
  assert.match(response.headers.get('content-type') || '', /application\/json/, 'Expected stateless JSON response')
  const data = await response.json()
  assert.equal(data.id, id)
  assert.equal(data.jsonrpc, '2.0')
  assert.ok(!data.error, method + ' JSON-RPC failure: ' + JSON.stringify(data.error))
  return data.result
}
function jsonText(result) {
  assert.ok(!result.isError, 'Tool returned error: ' + result.content?.[0]?.text)
  assert.ok(result.content?.some(x => x.type === 'text'))
  return JSON.parse(result.content.find(x => x.type === 'text').text)
}
// OpenAI requires the raw token (not HTML) at the hostname root.
const expectedChallenge = await readFile(new URL('../public/.well-known/openai-apps-challenge', import.meta.url), 'utf8')
const challengeUrl = new URL('/.well-known/openai-apps-challenge', url)
const challengeResponse = await fetch(challengeUrl, { signal: AbortSignal.timeout(20000) })
assert.equal(challengeResponse.status, 200, 'Challenge URL returned HTTP ' + challengeResponse.status)
const actualChallenge = await challengeResponse.text()
assert.equal(actualChallenge.trim(), expectedChallenge.trim(),
  'OpenAI domain challenge payload differs from the published source')
assert.ok(!actualChallenge.includes('<html'), 'Expected raw token, not an HTML page')
console.log('SSTIM OpenAI domain challenge PASS:', challengeUrl.href)
const get = await fetch(url, { signal: AbortSignal.timeout(20000) })
assert.equal(get.status, 405, 'GET should not open a serverless SSE stream')
const initialized = await invoke('initialize', {
  protocolVersion: '2025-11-25',
  capabilities: {},
  clientInfo: { name: 'sstim-live-smoke', version: '1.0.0' },
}, 1)
assert.equal(initialized.serverInfo.name, 'sstim-reference')
const EXPECTED_TOOLS = ['sstim_get_concept', 'sstim_list_releases', 'sstim_prepare_feedback',
  'sstim_search_concepts', 'sstim_search_directory']
// Right after a push Netlify may still serve the previous function: wait up to
// five minutes for the published tool list before failing on it.
let listed = await invoke('tools/list', {}, 2)
for (let attempt = 0; attempt < 30 &&
    listed.tools.map(x => x.name).sort().join() !== EXPECTED_TOOLS.join(); attempt++) {
  await new Promise(resolve => setTimeout(resolve, 10000))
  listed = await invoke('tools/list', {}, 2)
}
const names = listed.tools.map(x => x.name).sort()
assert.deepEqual(names, EXPECTED_TOOLS)
assert.ok(listed.tools.every(x => x.annotations?.readOnlyHint === true && x.annotations?.destructiveHint === false))
assert.ok(listed.tools.every(x => typeof x.title === 'string' && x.title.length > 5 &&
  x.annotations?.title === x.title), 'Anthropic requires a readable title for every tool')

const releases = jsonText(await invoke('tools/call', { name:'sstim_list_releases', arguments:{} }, 3))
assert.match(releases.latestRelease, /^\d+\.\d+\.\d+$/)
assert.ok(Array.isArray(releases.releases) && releases.releases.length)
const search = jsonText(await invoke('tools/call', {
  name:'sstim_search_concepts', arguments:{ query:'stimulat', limit:3 },
}, 4))
assert.ok(Array.isArray(search.results))
assert.ok(search.results.length > 0, 'Search produced no results')
assert.ok(search.results.every(x => /^https:\/\//.test(x.iri)))
// A phrase no term contains is tried word by word (src/conceptWords.mjs). Its
// tool list did not change with it, so wait for the deploy here too.
const wordSearch = async () => jsonText(await invoke('tools/call', {
  name: 'sstim_search_concepts', arguments: { query: 'vibroacoustic therapy device', limit: 3 },
}, 11))
let byWords = await wordSearch()
for (let attempt = 0; attempt < 20 && !byWords.totalMatches; attempt++) {
  await new Promise(resolve => setTimeout(resolve, 10000))
  byWords = await wordSearch()
}
assert.equal(byWords.results[0]?.curie, 'sstim-v:techVibroacoustic', 'Word search did not find the vibroacoustic term')
assert.ok(byWords.notice && byWords.results[0].matchedWords.length, 'Word search did not say that it matched words')
const first = search.results[0]
const concept = jsonText(await invoke('tools/call', {
  name:'sstim_get_concept', arguments:{ identifier:first.curie || first.iri, release:search.release },
}, 5))
assert.equal(concept.term.iri, first.iri)
assert.equal(concept.release, search.release)
const feedback = jsonText(await invoke('tools/call', {
  name:'sstim_prepare_feedback', arguments:{},
}, 6))
assert.match(feedback.url, /^https:\/\/w3c-cg\.github\.io\/sstim\/contribute\//)
for (const release of ['0.20.0', '0.21.0']) {
  const qualified = jsonText(await invoke('tools/call', {
    name: 'sstim_prepare_feedback',
    arguments: { identifier: 'sstim-v:mechanismAmplitudeModulation', release },
  }, 8))
  assert.equal(qualified.release, release)
  assert.equal(new URL(qualified.url).searchParams.get('release'), release)
}

// Directory search (ADR 0076): the published directory, with its records.
const directory = jsonText(await invoke('tools/call', {
  name: 'sstim_search_directory', arguments: { withRecord: true, limit: 20 },
}, 9))
assert.ok(directory.total > 0 && directory.items.every(x => x.record?.iri?.startsWith('https://w3id.org/sstim/implementation/')),
  'Directory search returned no implementation records')
assert.ok(directory.notice?.some(x => /not endorsement/.test(x)), 'Directory search lost its listing notice')
const field = jsonText(await invoke('tools/call', {
  name: 'sstim_search_directory', arguments: { query: 'light', limit: 5 },
}, 10))
assert.ok(field.total > 0, 'Directory search for "light" found nothing')

const rejected = await fetch(url, {
  method:'POST', headers, signal:AbortSignal.timeout(20000),
  body:JSON.stringify({ jsonrpc:'2.0', id:7, method:'tools/call',
    params:{name:'sstim_submit_contribution',arguments:{}} }),
})
assert.equal(rejected.status, 200)
const noWrite = await rejected.json()
assert.ok(noWrite.error || noWrite.result?.isError, 'Write tool should not be callable')
console.log('SSTIM remote MCP live smoke PASS: HTTP, initialization, read-only inventory, API lookups, term provenance, feedback, directory search, and no-write boundary')
console.log('Latest release:', releases.latestRelease, 'Concept:', first.curie || first.iri)

// The public usage read-out (ADR 0069). Right after a push the new function may
// still be deploying, so give it up to five minutes to answer.
const usageUrl = new URL('/usage?days=2', url)
let usage
for (let attempt = 0; attempt < 30 && !usage; attempt++) {
  const response = await fetch(usageUrl, { headers: { 'user-agent': userAgent }, signal: AbortSignal.timeout(20000) })
  if (response.status === 200) usage = await response.json()
  else await new Promise(resolve => setTimeout(resolve, 10000))
}
assert.ok(usage, 'Usage read-out did not answer HTTP 200 within five minutes: ' + usageUrl.href)
assert.ok(Array.isArray(usage.byDay) && usage.totals && typeof usage.totals === 'object', 'Usage read-out has the wrong shape')
assert.ok(usage.privacy && usage.decision, 'Usage read-out lost its privacy statement')
console.log('SSTIM usage read-out PASS:', usageUrl.href, JSON.stringify(usage.totals))
