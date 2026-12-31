// Aggregate usage counts (ADR 0069, ADR 0070): what is counted, what is never
// stored, and that counting can never break a request. No network: the concept
// client and the blob store are fakes.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHandler } from '../netlify/functions/mcp.mjs'
import usageDefault, { createUsageHandler, config as usageConfig } from '../netlify/functions/usage.mjs'
import {
  catalogTerm, clientKind, clientName, countryCode, matchBand, methodName, parseUsageKey, speedBand,
  summarize, usageKey, userAgentClient, utcDay,
} from '../src/usage.mjs'

function fakeStore({ failWrites = false, failLists = false } = {}) {
  const blobs = new Map()
  return {
    blobs,
    async set(key, value) {
      if (failWrites) throw new Error('store down')
      blobs.set(key, value)
    },
    async list({ prefix = '' } = {}) {
      if (failLists) throw new Error('store down')
      return { blobs: [...blobs.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key, etag: 'e' })), directories: [] }
    },
  }
}
const ALPHA = { iri: 'https://w3id.org/sstim/vocab#alpha', curie: 'sstim-v:alpha', label: 'Alpha' }
// Shaped like @sstim/mcp/client: a search echoes its query back in the response.
const fakeClient = {
  listReleases: async () => ({ latestRelease: '0.21.0', releases: [] }),
  searchConcepts: async ({ query }) => query.includes('nothing')
    ? { release: '0.21.0', query, totalMatches: 0, results: [] }
    : { release: '0.21.0', query, totalMatches: 7, results: [ALPHA, { iri: 'https://w3id.org/sstim/vocab#beta', curie: 'sstim-v:beta' }] },
  getConcept: async ({ identifier }) => {
    if (identifier === ALPHA.iri || identifier === ALPHA.curie) return { release: '0.21.0', term: { ...ALPHA, version: '0.21.0' } }
    if (identifier === 'foreign') return { release: '0.21.0', term: { iri: 'https://example.org/x', curie: 'ex:x' } }
    throw new Error('Concept not found: use an exact IRI or CURIE from search results')
  },
  prepareFeedback: async ({ identifier } = {}) => identifier
    ? { url: 'https://w3c-cg.github.io/sstim/contribute/?term=x', iri: ALPHA.iri, release: '0.21.0' }
    : { url: 'https://w3c-cg.github.io/sstim/contribute/' },
}
const post = (body, headers = {}) => new Request('https://sstim-mcp.netlify.app/mcp', {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
  body: JSON.stringify(body),
})
const call = (id, name, args) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } })
const events = store => [...store.blobs.keys()].map(parseUsageKey)
const records = store => events(store).map(e => [e.method, e.tool, e.outcome, e.client].join(' ')).sort()

test('counts an initialize under the name the client reports', async () => {
  const store = fakeStore()
  const handler = createHandler({ usageStore: () => store, conceptClient: fakeClient })
  const response = await handler(post({ jsonrpc: '2.0', id: 1, method: 'initialize',
    params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'SSTIM CI', version: '1' } } },
  { 'user-agent': 'node' }))
  assert.equal(response.status, 200)
  assert.equal((await response.json()).result.serverInfo.name, 'sstim-reference')
  assert.deepEqual(records(store), ['initialize - ok sstim-ci'])
  const [key] = store.blobs.keys()
  assert.match(key, new RegExp(`^v2/${utcDay()}/initialize/-/ok/sstim-ci/-/[a-z0-9.-]+/-/-/[0-9a-f-]{36}$`))
})

test('counts tool calls by tool and outcome, never their inputs', async () => {
  const store = fakeStore()
  const handler = createHandler({ usageStore: () => store, conceptClient: fakeClient })
  const ua = { 'user-agent': 'OpenAI-MCP/1.0 (+https://openai.com/bot)' }
  for (const body of [
    { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
    call(2, 'sstim_search_concepts', { query: 'confidential patient phrase' }),
    call(3, 'sstim_get_concept', { identifier: 'secret-identifier' }),
    call(4, 'sstim_submit_contribution', {}),
    call(5, 'sstim_search_concepts', { query: 'x' }),
  ]) assert.equal((await handler(post(body, ua))).status, 200)
  assert.deepEqual(records(store), [
    'tools-call sstim_get_concept error openai-mcp',
    'tools-call sstim_search_concepts error openai-mcp',
    'tools-call sstim_search_concepts ok openai-mcp',
    'tools-call unknown error openai-mcp',
    'tools-list - ok openai-mcp',
  ])
  // The search response echoes its query; none of it may reach the store.
  const stored = [...store.blobs.keys(), ...store.blobs.values()].join('\n')
  for (const secret of ['confidential', 'patient', 'phrase', 'secret', 'submit_contribution', 'openai.com', '1.0'])
    assert.ok(!stored.includes(secret), `stored data must not contain "${secret}"`)
  assert.ok([...store.blobs.values()].every(v => v === '1'))
})

test('records the catalog term, the match band, the country and the speed band', async () => {
  const store = fakeStore()
  let t = 0
  const handler = createHandler({ usageStore: () => store, conceptClient: fakeClient, clock: () => (t += 600) })
  const context = { geo: { country: { code: 'BR' } } }
  const ua = { 'user-agent': 'claude-code/2.0' }
  for (const body of [
    call(1, 'sstim_search_concepts', { query: 'alpha waves' }),
    call(2, 'sstim_search_concepts', { query: 'nothing here at all' }),
    call(3, 'sstim_get_concept', { identifier: ALPHA.iri }),
    call(4, 'sstim_get_concept', { identifier: 'foreign' }),
    call(5, 'sstim_prepare_feedback', { identifier: ALPHA.curie }),
    call(6, 'sstim_get_concept', { identifier: 'sstim-v:typed-but-missing' }),
  ]) await handler(post(body, ua), context)
  const facts = events(store).map(e => [e.tool, e.outcome, e.country, e.speed, e.matches, e.term].join(' ')).sort()
  assert.deepEqual(facts, [
    'sstim_get_concept error BR 0.25-1s - -',
    'sstim_get_concept ok BR 0.25-1s - -',
    'sstim_get_concept ok BR 0.25-1s - sstim-v:alpha',
    'sstim_prepare_feedback ok BR 0.25-1s - sstim-v:alpha',
    'sstim_search_concepts ok BR 0.25-1s 0 -',
    'sstim_search_concepts ok BR 0.25-1s 5-19 sstim-v:alpha',
  ])
  const keys = [...store.blobs.keys()].join('\n')
  assert.ok(keys.includes('/sstim-v%3Aalpha/'), 'terms are URI-encoded in the key')
  for (const typed of ['waves', 'nothing', 'typed-but-missing', 'example.org', 'ex%3Ax'])
    assert.ok(!keys.includes(typed), `"${typed}" was typed or foreign and must not be stored`)
})

test('counts each request of a batch and no notification', async () => {
  const store = fakeStore()
  const handler = createHandler({ usageStore: () => store, conceptClient: fakeClient })
  await handler(post({ jsonrpc: '2.0', method: 'notifications/initialized' }))
  assert.equal(store.blobs.size, 0)
  await handler(post([
    { jsonrpc: '2.0', id: 'a', method: 'ping' },
    call('b', 'sstim_list_releases', {}),
  ], { 'user-agent': 'Claude-User' }))
  assert.deepEqual(records(store), ['ping - ok claude-user', 'tools-call sstim_list_releases ok claude-user'])
})

test('names MCP methods from a fixed list and nothing else', async () => {
  const store = fakeStore()
  const handler = createHandler({ usageStore: () => store, conceptClient: fakeClient })
  for (const [id, method] of [[1, 'resources/list'], [2, 'prompts/list'], [3, 'resources/templates/list'],
    [4, 'logging/setLevel'], [5, 'private/free text method']]) {
    await handler(post({ jsonrpc: '2.0', id, method, params: {} }, { 'user-agent': 'openai-mcp/1.0.0' }))
  }
  assert.deepEqual(records(store), [
    'logging-setlevel - error openai-mcp',
    'other - error openai-mcp',
    'prompts-list - error openai-mcp',
    'resources-list - error openai-mcp',
    'resources-templates-list - error openai-mcp',
  ])
  assert.ok(![...store.blobs.keys()].join('\n').includes('free text'))
  assert.equal(methodName('tools/call'), 'tools-call')
  assert.equal(methodName('server/discover'), 'server-discover')
  assert.equal(methodName('notifications/initialized'), 'other')
})

test('people-facing clients are told apart from our checks and from crawlers', () => {
  for (const name of ['openai-mcp', 'claude-ai', 'claude-user', 'claude-code', 'cursor-vscode',
    'visual-studio-code', 'github-copilot-chat', 'codex-mcp-client', 'gemini-cli-mcp-client', 'zed'])
    assert.equal(clientKind(name), 'people', name)
  for (const name of ['posthog-mcp-registry-probe', 'mcp4copilot-probe', 'node', 'curl', 'mozilla',
    'python-requests', 'glama', 'claude-codex-bot', 'unknown'])
    assert.equal(clientKind(name), 'automated', name)
  assert.equal(clientKind('sstim-live-smoke'), 'ours')
})

test('the probable-people view keeps only people-facing calls and no countries', async () => {
  const store = fakeStore()
  const day = utcDay()
  for (const [rest, id] of [
    ['initialize/-/ok/openai-mcp/US/under-0.25s/-/-', 'a'],
    ['tools-call/sstim_get_concept/ok/claude-code/IT/0.25-1s/-/sstim-v%3Aalpha', 'b'],
    ['tools-call/sstim_search_concepts/ok/claude-code/IT/0.25-1s/0/-', 'c'],
    ['initialize/-/ok/posthog-mcp-registry-probe/US/under-0.25s/-/-', 'd'],
    ['tools-call/sstim_get_concept/ok/mcp4copilot-probe/DE/1-3s/-/sstim-v%3Agamma', 'e'],
    ['tools-call/sstim_get_concept/ok/sstim-live-smoke/US/under-0.25s/-/sstim-v%3Abeta', 'f'],
  ]) await store.set(`v2/${day}/${rest}/${id}`, '1')
  const { probablePeople: p, lookups } = await summarize(store, { days: 1, today: day })
  assert.deepEqual(p.clients, [{ client: 'claude-code', n: 2 }, { client: 'openai-mcp', n: 1 }])
  assert.deepEqual(p.totals, { initialize: 1, 'tools-call': 2 })
  assert.deepEqual(p.perDay, [{ day, n: 3 }])
  assert.deepEqual(p.lookups, [{ term: 'sstim-v:alpha', n: 1 }])
  assert.deepEqual(p.searchMatches, [{ band: '0', n: 1 }])
  assert.equal(p.countries, undefined, 'people are never crossed with country')
  assert.ok(p.about.includes('ChatGPT') && p.decision.includes('0071'))
  // The window-wide summaries still cover every outside client, crawlers included.
  assert.deepEqual(lookups, [{ term: 'sstim-v:alpha', n: 1 }, { term: 'sstim-v:gamma', n: 1 }])
})

test('a failing store never breaks a request, and outside Netlify nothing is counted', async () => {
  const broken = createHandler({ usageStore: () => fakeStore({ failWrites: true }), conceptClient: fakeClient })
  const response = await broken(post(call(1, 'sstim_list_releases', {})))
  assert.equal(response.status, 200)
  assert.equal((await response.json()).result.structuredContent.latestRelease, '0.21.0')
  const noStore = createHandler({ usageStore: () => null, conceptClient: fakeClient })
  assert.equal((await noStore(post(call(2, 'sstim_list_releases', {})))).status, 200)
})

test('waits for the count only when the platform cannot finish it later', async () => {
  const store = fakeStore()
  const handler = createHandler({ usageStore: () => store, conceptClient: fakeClient })
  const pending = []
  await handler(post(call(1, 'sstim_list_releases', {})), { waitUntil: p => pending.push(p) })
  assert.equal(pending.length, 1)
  await Promise.all(pending)
  assert.equal(store.blobs.size, 1)
})

test('every stored field is reduced to a short, fixed vocabulary', () => {
  assert.equal(clientName('Claude Code'), 'claude-code')
  assert.equal(clientName('../../etc/passwd'), 'etc-passwd')
  assert.equal(clientName('x'.repeat(80)).length, 40)
  assert.equal(clientName(''), 'unknown')
  assert.equal(clientName(null), 'unknown')
  assert.equal(userAgentClient('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'mozilla')
  assert.equal(userAgentClient('openai-mcp/1.0.0'), 'openai-mcp')
  assert.equal(userAgentClient(undefined), 'unknown')
  assert.equal(countryCode('br'), 'BR')
  for (const bad of ['BRA', 'B', '', undefined, 42, 'B1']) assert.equal(countryCode(bad), '-')
  assert.deepEqual([100, 250, 999, 1000, 2999, 3000].map(speedBand),
    ['under-0.25s', '0.25-1s', '0.25-1s', '1-3s', '1-3s', 'over-3s'])
  assert.deepEqual([-1, NaN, undefined].map(speedBand), ['-', '-', '-'])
  assert.deepEqual([0, 1, 4, 5, 19, 20, 400].map(matchBand), ['0', '1-4', '1-4', '5-19', '5-19', '20-or-more', '20-or-more'])
  assert.deepEqual([-1, 2.5, '3', undefined].map(matchBand), ['-', '-', '-', '-'])
  assert.equal(catalogTerm({ iri: 'https://w3id.org/sstim#Stimulus', curie: 'sstim:Stimulus' }), 'sstim:Stimulus')
  assert.equal(catalogTerm({ iri: 'https://w3id.org/sstim/vocab#alpha' }), 'sstim-v:alpha')
  assert.equal(catalogTerm({ iri: 'https://w3id.org/sstim/vocab#alpha', curie: 'not a curie' }), 'sstim-v:alpha')
  assert.equal(catalogTerm({ iri: 'https://w3id.org/sstim/implementation/x' }), 'https://w3id.org/sstim/implementation/x')
  for (const bad of [null, {}, { iri: 'https://evil.example/x', curie: 'sstim:x' }, { iri: 'https://w3id.org/sstimx#a' },
    { iri: 'https://w3id.org/sstim/' + 'x'.repeat(300) }]) assert.equal(catalogTerm(bad), '-')
  const key = usageKey({ day: '2026-11-29', method: 'tools-call', tool: 'sstim_get_concept', outcome: 'ok',
    client: 'claude-code', country: 'BR', speed: '1-3s', matches: '-', term: 'https://w3id.org/sstim/vocab#alpha' }, 'id')
  assert.equal(key.split('/').length, 11, 'an IRI cannot add separators to the key')
  assert.equal(parseUsageKey(key).term, 'sstim-v:alpha')
  // The store lists keys decoded; a slash in an IRI must not cut it to "https:".
  assert.equal(parseUsageKey(decodeURIComponent(key)).term, 'sstim-v:alpha')
  assert.equal(parseUsageKey('v1/2026-11-29/initialize/-/ok/sstim-ci/id').country, '-')
  assert.equal(parseUsageKey('v9/2026-11-29/x/y/z/c/id'), null)
})

test('the public read-out gives daily counts and one-dimension summaries without our checks', async () => {
  assert.equal(usageConfig.path, '/usage')
  assert.equal(typeof usageDefault, 'function')
  const store = fakeStore()
  const today = utcDay()
  const yesterday = utcDay(new Date(Date.parse(today) - 86_400_000))
  for (const [day, rest, id] of [
    [today, 'initialize/-/ok/openai-mcp/US/under-0.25s/-/-', 'a'],
    [today, 'initialize/-/ok/openai-mcp/US/0.25-1s/-/-', 'b'],
    [today, 'tools-call/sstim_search_concepts/ok/openai-mcp/US/0.25-1s/0/-', 'c'],
    [today, 'tools-call/sstim_get_concept/ok/claude-code/BR/1-3s/-/sstim-v%3Aalpha', 'd'],
    [today, 'tools-call/sstim_get_concept/ok/sstim-live-smoke/US/under-0.25s/-/sstim-v%3Abeta', 'e'],
  ]) await store.set(`v2/${day}/${rest}/${id}`, '1')
  await store.set(`v1/${yesterday}/initialize/-/ok/sstim-live-smoke/f`, '1')
  const usage = createUsageHandler({ usageStore: () => store })
  const response = await usage(new Request('https://sstim-mcp.netlify.app/usage?days=2'))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), '*')
  const data = await response.json()
  assert.equal(data.since, yesterday)
  assert.equal(data.until, today)
  assert.deepEqual(data.totals, { initialize: 3, 'tools-call': 3 })
  assert.deepEqual(data.byDay.map(d => d.day), [yesterday, today])
  assert.deepEqual(data.byDay[1].counts[0], { method: 'initialize', tool: '-', outcome: 'ok', client: 'openai-mcp', n: 2 })
  assert.ok(data.byDay[1].counts.some(c => c.client === 'sstim-live-smoke'), 'byDay keeps our own checks')
  assert.deepEqual(data.countries, [{ country: 'US', n: 3 }, { country: 'BR', n: 1 }])
  assert.deepEqual(data.speed, [{ band: '0.25-1s', n: 2 }, { band: '1-3s', n: 1 }, { band: 'under-0.25s', n: 1 }])
  assert.deepEqual(data.searchMatches, [{ band: '0', n: 1 }])
  assert.deepEqual(data.lookups, [{ term: 'sstim-v:alpha', n: 1 }], 'summaries leave out sstim-* clients')
  assert.deepEqual(data.searchTopHits, [])
  assert.ok(data.privacy && data.ownChecks && data.countryCaveat && data.decision && data.extendedBy)
  const published = JSON.stringify(data)
  assert.ok(!/\bv[12]\//.test(published), 'no stored key is exposed')
  for (const key of store.blobs.keys()) assert.ok(!published.includes(key))
  assert.equal((await usage(new Request('https://sstim-mcp.netlify.app/usage', { method: 'POST' }))).status, 405)
  const down = createUsageHandler({ usageStore: () => fakeStore({ failLists: true }) })
  assert.equal((await down(new Request('https://sstim-mcp.netlify.app/usage'))).status, 503)
})

test('the read-out window is 1 to 90 days', async () => {
  const store = fakeStore()
  const wide = await summarize(store, { days: 1000, today: '2026-11-29' })
  assert.equal(wide.since, '2026-09-01')
  const narrow = await summarize(store, { days: 'zero', today: '2026-11-29' })
  assert.equal(narrow.since, '2026-10-31')
  assert.deepEqual(narrow.byDay, [])
})
