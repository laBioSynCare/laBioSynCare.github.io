import test from 'node:test'
import assert from 'node:assert/strict'
import { createHandler, DIRECTORY_TOOL_LIVE } from '../netlify/functions/mcp.mjs'
import { createDirectoryClient, queryTokens } from '../src/directory.mjs'
import { usageEvents } from '../src/usage.mjs'

// A small feed in the published shape (sstim-ecosystem-directory-v1).
const FEED = {
  model: 'sstim-ecosystem-directory-v1',
  title: 'SSTIM sensory stimulation directory',
  page: 'https://w3c-cg.github.io/sstim/ecosystem/directory/',
  listingChecked: '2026-10-08',
  notice: ['A listing, not a set of SSTIM records.', 'Listing is not endorsement.'],
  vocabulary: {
    kinds: [{ id: 'company', label: 'Company' }, { id: 'product', label: 'Product or application' },
      { id: 'project', label: 'Project or open tool' }],
    modalities: [{ id: 'visual', label: 'Visual' }, { id: 'auditory', label: 'Auditory' },
      { id: 'tactile', label: 'Tactile' }],
    reviews: [{ id: 'candidate', label: 'Candidate' }, { id: 'reviewed', label: 'Reviewed as sensory stimulation' }],
    eras: [{ id: 'active', label: 'Active' }, { id: 'past', label: 'Past' }],
  },
  counts: { listed: 3, records: 2, listedWithRecord: 1 },
  items: [
    { id: 'aurora', name: 'Aurora Labs', listed: true, kind: 'company', country: 'Denmark',
      modalities: ['visual'], review: 'candidate', era: 'active',
      summary: 'Develops 40 Hz light stimulation for dementia research.',
      source: 'https://aurora.example', entry: 'https://w3c-cg.github.io/sstim/ecosystem/directory/#aurora', record: null },
    { id: 'beat-app', name: 'Beat App', listed: true, kind: 'product', country: null,
      modalities: ['auditory'], review: 'reviewed', era: 'active',
      summary: 'Application with rhythmic audio and light sessions.',
      source: 'https://beat.example', entry: 'https://w3c-cg.github.io/sstim/ecosystem/directory/#beat-app',
      record: { iri: 'https://w3id.org/sstim/implementation/beat', label: 'Beat App',
        description: 'Commercial application.', profile: 'https://w3c-cg.github.io/sstim/implementation/beat/',
        website: 'https://beat.example', operatingSystems: ['Android', 'iOS'], partOf: null } },
    { id: 'record:tool', name: 'Light Tool', listed: false, kind: null, country: null, modalities: [],
      review: null, era: null, summary: 'Open reference software.', source: null, entry: null,
      record: { iri: 'https://w3id.org/sstim/implementation/tool', label: 'Light Tool',
        description: 'Open reference software.', profile: 'https://w3c-cg.github.io/sstim/implementation/tool/',
        website: null, operatingSystems: [], partOf: null } },
  ],
}
const fakeFetch = (body = FEED, counter = { n: 0 }) => async () => {
  counter.n += 1
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
}

test('the public endpoint offers directory search', () => {
  // Switched on with the ChatGPT and Claude plugin versions that describe it.
  assert.equal(DIRECTORY_TOOL_LIVE, true)
})

test('query words fold case and accents, keep numbers, and drop function words and plurals', () => {
  assert.deepEqual(queryTokens('40 Hz Lumière, a'), ['40', 'hz', 'lumiere'])
  assert.deepEqual(queryTokens('Which companies work with light and sound?'), ['company', 'light', 'sound'])
  assert.deepEqual(queryTokens('glass process labs'), ['glass', 'process', 'lab'])
})

test('falls back to items matching some words, and says so', async () => {
  const client = createDirectoryClient({ fetchImpl: fakeFetch() })
  const strict = await client.searchDirectory({ query: '40 Hz light' })
  assert.equal(strict.matched, 'every word')
  const loose = await client.searchDirectory({ query: 'light vestibular' })
  assert.equal(loose.matched, 'some of the words')
  assert.equal(loose.order, 'words matched, then match strength, then name')
  assert.deepEqual(loose.items.map(item => item.name), ['Light Tool', 'Aurora Labs', 'Beat App'])
  const none = await client.searchDirectory({ query: 'vestibular' })
  assert.equal(none.total, 0)
})

test('a short word must start a word: bed is not in described, nor 40 in 140', async () => {
  const items = [
    { ...FEED.items[0], name: 'Aurora', summary: 'First described beats at 140 Hz.' },
    { ...FEED.items[1], name: 'Lab Rest', summary: 'Beds for laboratories, at 40 Hz.', record: null },
  ]
  const client = createDirectoryClient({ fetchImpl: fakeFetch({ ...FEED, items }) })
  for (const query of ['bed', '40', 'lab']) {
    assert.deepEqual((await client.searchDirectory({ query })).items.map(item => item.name), ['Lab Rest'], query)
  }
})

test('ranks by match strength, then name, and never by record', async () => {
  const client = createDirectoryClient({ fetchImpl: fakeFetch() })
  const light = await client.searchDirectory({ query: 'light' })
  // A name match (Light Tool) outranks summary matches; the two summary matches
  // are in name order, so the item with a record is not moved up.
  assert.deepEqual(light.items.map(item => item.name), ['Light Tool', 'Aurora Labs', 'Beat App'])
  assert.equal(light.order, 'match strength, then name')
  const all = await client.searchDirectory({})
  assert.deepEqual(all.items.map(item => item.name), ['Aurora Labs', 'Beat App', 'Light Tool'])
  assert.equal(all.order, 'name')
})

test('every word must match, and filters narrow', async () => {
  const client = createDirectoryClient({ fetchImpl: fakeFetch() })
  assert.equal((await client.searchDirectory({ query: '40 hz light' })).total, 1)
  assert.deepEqual((await client.searchDirectory({ kind: 'product' })).items.map(i => i.name), ['Beat App'])
  assert.deepEqual((await client.searchDirectory({ modality: 'visual' })).items.map(i => i.name), ['Aurora Labs'])
  assert.deepEqual((await client.searchDirectory({ withRecord: true })).items.map(i => i.name), ['Beat App', 'Light Tool'])
  await assert.rejects(client.searchDirectory({ kind: 'vendor' }), /Unknown kind. Use one of: company/)
  await assert.rejects(client.searchDirectory({ query: '!!' }), /word of two or more/)
})

test('returns labels, the notice and the record layer only', async () => {
  const client = createDirectoryClient({ fetchImpl: fakeFetch() })
  const { items, notice, directory, source } = await client.searchDirectory({ query: 'beat' })
  assert.equal(items[0].kind, 'Product or application')
  assert.equal(items[0].review, 'Reviewed as sensory stimulation')
  assert.equal(items[0].record.profile, 'https://w3c-cg.github.io/sstim/implementation/beat/')
  assert.deepEqual(notice, FEED.notice)
  assert.equal(directory, FEED.page)
  const { participate } = await client.searchDirectory({ query: 'beat' })
  assert.equal(participate, 'https://w3c-cg.github.io/sstim/ecosystem/integration/#process')
  assert.match(source, /ecosystem\/directory\/index\.json$/)
})

test('caches the feed for minutes, and refuses a document of another shape', async () => {
  const counter = { n: 0 }
  let now = 0
  const client = createDirectoryClient({ fetchImpl: fakeFetch(FEED, counter), now: () => now })
  await client.searchDirectory({})
  await client.searchDirectory({ query: 'beat' })
  assert.equal(counter.n, 1)
  now = 11 * 60 * 1000
  await client.searchDirectory({})
  assert.equal(counter.n, 2)
  const wrong = createDirectoryClient({ fetchImpl: fakeFetch({ model: 'other', items: [] }) })
  await assert.rejects(wrong.searchDirectory({}), /Invalid SSTIM directory document/)
  assert.throws(() => createDirectoryClient({ url: 'http://example.org/x.json' }), /HTTPS/)
})

const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }
const call = (serve, body) => serve(new Request('https://sstim-mcp.netlify.app/mcp', {
  method: 'POST', headers, body: JSON.stringify(body),
})).then(response => response.json())

test('when switched on, the tool is listed read-only and answers', async () => {
  const directoryClient = createDirectoryClient({ fetchImpl: fakeFetch() })
  const serve = createHandler({ usageStore: () => null, directoryClient, directoryTool: true })
  const list = await call(serve, { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} })
  const tool = list.result.tools.find(entry => entry.name === 'sstim_search_directory')
  assert.ok(tool, 'listed')
  assert.equal(tool.title, 'Search the SSTIM directory')
  assert.equal(tool.annotations.readOnlyHint, true)
  assert.equal(tool.annotations.destructiveHint, false)
  assert.match(tool.description, /not endorsement, ranking or conformance/)
  const result = await call(serve, { jsonrpc: '2.0', id: 2, method: 'tools/call',
    params: { name: 'sstim_search_directory', arguments: { query: 'beat', limit: 5 } } })
  assert.equal(result.result.isError, undefined)
  assert.equal(result.result.structuredContent.items[0].name, 'Beat App')

  const off = createHandler({ usageStore: () => null, directoryClient, directoryTool: false })
  const offList = await call(off, { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} })
  assert.equal(offList.result.tools.some(entry => entry.name === 'sstim_search_directory'), false)
})

test('usage counts a directory search by its match band, never by what came up', () => {
  const requestText = JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/call',
    params: { name: 'sstim_search_directory', arguments: { query: 'beat' } } })
  const responseText = JSON.stringify({ jsonrpc: '2.0', id: 7,
    result: { structuredContent: { total: 6, items: [{ name: 'Beat App' }] } } })
  const [event] = usageEvents({ requestText, responseText, userAgent: 'sstim-ci/1', elapsedMs: 10, day: '2026-12-17' })
  assert.equal(event.tool, 'sstim_search_directory')
  assert.equal(event.matches, '5-19')
  assert.equal(event.term, '-')
})
