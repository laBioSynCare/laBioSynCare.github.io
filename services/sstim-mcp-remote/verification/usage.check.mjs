// Aggregate usage counts (ADR 0069): what is counted, what is never stored,
// and that counting can never break a request. No network: the concept client
// and the blob store are fakes.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHandler } from '../netlify/functions/mcp.mjs'
import usageDefault, { createUsageHandler, config as usageConfig } from '../netlify/functions/usage.mjs'
import { clientName, parseUsageKey, summarize, userAgentClient, utcDay } from '../src/usage.mjs'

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
const fakeClient = {
  listReleases: async () => ({ latestRelease: '0.21.0', releases: [] }),
  searchConcepts: async () => ({ release: '0.21.0', results: [] }),
  getConcept: async () => { throw new Error('Unknown SSTIM identifier') },
  prepareFeedback: async () => ({ url: 'https://w3c-cg.github.io/sstim/contribute/' }),
}
const post = (body, headers = {}) => new Request('https://sstim-mcp.netlify.app/mcp', {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
  body: JSON.stringify(body),
})
const call = (id, name, args) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } })
const records = store => [...store.blobs.keys()].map(parseUsageKey)
  .map(e => [e.method, e.tool, e.outcome, e.client].join(' ')).sort()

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
  assert.match(key, new RegExp(`^v1/${utcDay()}/initialize/-/ok/sstim-ci/[0-9a-f-]{36}$`))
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
  const stored = [...store.blobs.keys(), ...store.blobs.values()].join('\n')
  for (const secret of ['confidential', 'patient', 'secret', 'submit_contribution', 'openai.com', '1.0'])
    assert.ok(!stored.includes(secret), `stored data must not contain "${secret}"`)
  assert.ok([...store.blobs.values()].every(v => v === '1'))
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
  assert.deepEqual(records(store), ['other - ok claude-user', 'tools-call sstim_list_releases ok claude-user'])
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

test('client names are software names: short, lower case, no separators', () => {
  assert.equal(clientName('Claude Code'), 'claude-code')
  assert.equal(clientName('../../etc/passwd'), 'etc-passwd')
  assert.equal(clientName('x'.repeat(80)).length, 40)
  assert.equal(clientName(''), 'unknown')
  assert.equal(clientName(null), 'unknown')
  assert.equal(userAgentClient('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'mozilla')
  assert.equal(userAgentClient('openai-mcp/1.0.0'), 'openai-mcp')
  assert.equal(userAgentClient(undefined), 'unknown')
})

test('the public read-out gives daily aggregates and nothing per request', async () => {
  assert.equal(usageConfig.path, '/usage')
  assert.equal(typeof usageDefault, 'function')
  const store = fakeStore()
  const today = utcDay()
  const yesterday = utcDay(new Date(Date.parse(today) - 86_400_000))
  for (const [day, rest, id] of [
    [today, 'initialize/-/ok/openai-mcp', 'a'], [today, 'initialize/-/ok/openai-mcp', 'b'],
    [today, 'tools-call/sstim_search_concepts/ok/openai-mcp', 'c'],
    [yesterday, 'initialize/-/ok/sstim-live-smoke', 'd'],
  ]) await store.set(`v1/${day}/${rest}/${id}`, '1')
  const usage = createUsageHandler({ usageStore: () => store })
  const response = await usage(new Request('https://sstim-mcp.netlify.app/usage?days=2'))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), '*')
  const data = await response.json()
  assert.equal(data.since, yesterday)
  assert.equal(data.until, today)
  assert.deepEqual(data.totals, { initialize: 3, 'tools-call': 1 })
  assert.deepEqual(data.byDay.map(d => d.day), [yesterday, today])
  assert.deepEqual(data.byDay[1].counts[0], { method: 'initialize', tool: '-', outcome: 'ok', client: 'openai-mcp', n: 2 })
  assert.ok(data.privacy && data.ownChecks && data.decision)
  assert.ok(!JSON.stringify(data).includes('/a'), 'no stored key or id is exposed')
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
