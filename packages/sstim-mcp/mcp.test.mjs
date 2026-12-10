import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { describe, expect, it } from 'vitest'
import { createConceptClient, resolveApiBase } from './client.mjs'
import { about, createValidatorClient, makeDispatcher } from './server.mjs'

const root = 'https://w3c-cg.github.io/sstim/api/v1/'
const iri = 'https://w3id.org/sstim#Stimulation'
const digest = createHash('sha256').update(iri).digest('hex')
const path = 'terms/' + digest + '.json'
const terms = [
  { iri, curie: 'sstim:Stimulation', kind: 'class', label: 'Stimulation',
    definition: 'Applying a stimulus.', module: 'core', deprecated: false, path },
  { iri: 'https://w3id.org/sstim/vocab#alpha', curie: 'sstim-v:alpha',
    kind: 'concept', label: 'Alpha band', definition: 'Frequency interval.',
    module: 'vocab', deprecated: false, path: 'terms/' + 'f'.repeat(64) + '.json' },
  { iri: 'https://w3id.org/sstim#Old', curie: 'sstim:Old',
    kind: 'class', label: 'Old', deprecated: true,
    module: 'core', path: 'terms/' + 'a'.repeat(64) + '.json' },
]
const releases = ['0.18.0', '0.19.0'].map(version => ({
  version, path: 'releases/' + version + '/index.json', count: terms.length,
}))
const discovery = {
  model: 'sstim-concept-reference-discovery-v1',
  latestRelease: '0.19.0', releases,
}
const makeCatalog = release => ({
  model: 'sstim-concept-reference-v1', release, terms,
})
const makeDetail = version => ({
  iri, curie: 'sstim:Stimulation', label: 'Stimulation', kind: 'class', version,
  definitions: [{ value: 'Applying a stimulus.', language: 'en' }],
  sources: [{ module: 'core', source: 'ontology/' + version + '/sstim-core.ttl' }],
})
function fixtureFetch() {
  const calls = []
  const fetchImpl = async url => {
    const relative = url.href.slice(root.length)
    calls.push(relative)
    let object
    if (relative === 'index.json') object = discovery
    else if (/^releases\/0\.(18|19)\.0\/index\.json$/.test(relative)) {
      object = makeCatalog(relative.split('/')[1])
    } else if (/^releases\/0\.(18|19)\.0\/terms\//.test(relative) &&
      relative.endsWith(digest + '.json')) {
      object = makeDetail(relative.split('/')[1])
    }
    return object ? new Response(JSON.stringify(object), { status: 200,
      headers: { 'content-type': 'application/json' } }) :
      new Response('Not found', { status: 404 })
  }
  return { calls, fetchImpl }
}

describe('SSTIM MCP Concept Reference client', () => {
  it('enforces secure API base and allows loopback fixtures only', () => {
    expect(resolveApiBase(root).href).toBe(root)
    expect(resolveApiBase('http://127.0.0.1:8080/api/v1/').protocol).toBe('http:')
    for (const url of ['http://example.org/api/v1/', 'https://example.org/random/',
      'https://test:secret@example.org/api/v1/', 'https://example.org/api/v1/?x=1']) {
      expect(() => resolveApiBase(url)).toThrow()
    }
  })
  it('discovers release 0.19, searches and retrieves exact term records', async () => {
    const { calls, fetchImpl } = fixtureFetch()
    const c = createConceptClient({ apiBase: root, fetchImpl })
    const info = await c.listReleases()
    expect(info.latestRelease).toBe('0.19.0')
    const found = await c.searchConcepts({ query: 'stimula' })
    expect(found.release).toBe('0.19.0')
    expect(found.results).toHaveLength(1)
    expect(found.results[0].curie).toBe('sstim:Stimulation')
    expect((await c.getConcept({ identifier: iri })).term.version).toBe('0.19.0')
    expect((await c.getConcept({ identifier: 'sstim:Stimulation', release: '0.18.0' })).term.version).toBe('0.18.0')
    const feedback = await c.prepareFeedback({ identifier: 'sstim:Stimulation' })
    expect(new URL(feedback.url).searchParams.get('term')).toBe(iri)
    expect(new URL(feedback.url).searchParams.get('release')).toBe('0.19.0')
    const older = await c.prepareFeedback({ identifier: iri, release: '0.18.0' })
    expect(new URL(older.url).searchParams.get('release')).toBe('0.18.0')
    expect(feedback.notice).toContain('not')
    expect((await c.prepareFeedback()).url).toBe('https://w3c-cg.github.io/sstim/contribute/')
    expect(calls.filter(x => x === 'index.json')).toHaveLength(1)
  })
  it('reports expected errors without confusing released and dev versions', async () => {
    const c = createConceptClient({ apiBase: root, fetchImpl: fixtureFetch().fetchImpl })
    await expect(c.searchConcepts({ query: '' })).rejects.toThrow(/nonempty/)
    await expect(c.searchConcepts({ query: 'a' })).rejects.toThrow(/two/)
    await expect(c.searchConcepts({ query: 'alpha', limit: 21 })).rejects.toThrow(/limit/)
    await expect(c.getConcept({ identifier: 'Stimulation' })).rejects.toThrow(/exact IRI or CURIE/)
    await expect(c.searchConcepts({ query: 'alpha', release: '0.20.0-dev' })).rejects.toThrow(/Unsupported/)
    expect((await c.searchConcepts({ query: 'old' })).results).toHaveLength(0)
    expect((await c.searchConcepts({ query: 'old', includeDeprecated: true })).results).toHaveLength(1)
  })
})

describe('editor MCP configuration examples', () => {
  const sample = name => readFileSync(new URL('./examples/' + name, import.meta.url), 'utf8')

  it('provides npm-backed stdio configurations for VS Code, Cursor, and Gemini', () => {
    const vscode = JSON.parse(sample('vscode.mcp.json'))
    const cursor = JSON.parse(sample('cursor.mcp.json'))
    const gemini = JSON.parse(sample('gemini.settings.json'))
    expect(Object.keys(vscode.servers)).toEqual(['sstim'])
    expect(vscode.servers.sstim.type).toBe('stdio')
    for (const config of [vscode.servers.sstim, cursor.mcpServers.sstim,
      gemini.mcpServers.sstim]) {
      expect(config.command).toBe('npx')
      expect(config.args).toEqual(['--yes', '@sstim/mcp@0.4.0'])
    }
  })

  it('provides correct npm command fields to Codex TOML and Neovim Lua', () => {
    const codex = sample('codex.config.toml')
    const neovim = sample('neovim-codecompanion.lua')
    expect(codex).toContain('[mcp_servers.sstim]')
    expect(codex).toContain('command = "npx"')
    expect(codex).toContain('args = ["--yes", "@sstim/mcp@0.4.0"]')
    expect(neovim).toContain('require("codecompanion").setup')
    expect(neovim).toContain('default_servers = { "sstim" }')
    expect(neovim).toContain('cmd = { "npx", "--yes", "@sstim/mcp@0.4.0" }')
  })
})

describe('SSTIM MCP protocol dispatcher', () => {
  const mock = {
    listReleases: async () => ({ latestRelease: '0.19.0', releases }),
    searchConcepts: async () => ({ results: [terms[0]], totalMatches: 1 }),
    getConcept: async () => ({ term: makeDetail('0.19.0') }),
    prepareFeedback: async () => ({ url: 'https://w3c-cg.github.io/sstim/contribute/' }),
  }
  const feedback = {
    draftContribution: (a) => ({ title:a.title, submitted:false }),
    listContributions: async () => ({ results:[] }),
    getContribution: async ({number}) => ({ number, state:'open' }),
    submitContribution: async () => ({ submitted:true, number:42 }),
  }
  it('requires initialization and differentiates read and write tools', async () => {
    const dispatch = makeDispatcher(mock, feedback)
    const send = (id, method, params) => dispatch({ jsonrpc: '2.0', id, method, params })
    expect((await send(1, 'tools/list')).error.code).toBe(-32000)
    const init = await send(2, 'initialize', {
      protocolVersion: '2025-11-25', clientInfo: { name: 'test', version: '1' }, capabilities: {},
    })
    expect(init.result.protocolVersion).toBe('2025-11-25')
    expect(init.result.capabilities.tools.listChanged).toBe(false)
    expect(await dispatch({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBe(null)
    const list = await send(3, 'tools/list')
    expect(list.result.tools.map(t => t.name)).toEqual([
      'sstim_list_releases', 'sstim_search_concepts', 'sstim_get_concept', 'sstim_prepare_feedback',
      'sstim_validate', 'sstim_compare_releases',
      'sstim_draft_contribution', 'sstim_list_contributions', 'sstim_get_contribution', 'sstim_submit_contribution',
    ])
    expect(list.result.tools.filter(x => x.name !== 'sstim_submit_contribution').every(x => x.annotations.readOnlyHint)).toBe(true)
    expect(list.result.tools.at(-1).annotations.readOnlyHint).toBe(false)
    const result = await send(4, 'tools/call', { name: 'sstim_search_concepts',
      arguments: { query: 'stimulation' } })
    expect(result.result.structuredContent.totalMatches).toBe(1)
    expect(result.result.isError).toBe(false)
    const proposal = { kind:'research-need', stance:'request', title:'Perception research',
      description:'Need an explicit source-sensitive description' }
    const submitted = await send(9, 'tools/call', { name:'sstim_submit_contribution',
      arguments:{...proposal,approvedForPublicSubmission:true} })
    expect(submitted.result.structuredContent.submitted).toBe(true)
    const invalid = await send(10,'tools/call',{name:'sstim_submit_contribution',
      arguments:{...proposal,approvedForPublicSubmission:'true'}})
    expect(invalid.error.code).toBe(-32602)
    const bad = await send(5, 'tools/call', { name: 'sstim_get_concept',
      arguments: { identifier: ['bad'] } })
    expect(bad.error.code).toBe(-32602)
    expect((await send(6, 'tools/call', { name: 'not_a_tool' })).error.code).toBe(-32602)
    expect((await send(7, 'server/discover')).error.code).toBe(-32601)
  })
  it('answers 2026-07-28 stateless requests with the fields that protocol requires', async () => {
    const dispatch = makeDispatcher(mock, feedback)
    const _meta = {
      'io.modelcontextprotocol/protocolVersion': '2026-07-28',
      'io.modelcontextprotocol/clientCapabilities': {},
      'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' },
    }
    const send = (id, method, params = {}) => dispatch({ jsonrpc: '2.0', id, method, params: { ...params, _meta } })
    const cacheable = (result) => {
      expect(result.resultType).toBe('complete')
      expect(Number.isFinite(result.ttlMs) && result.ttlMs >= 0).toBe(true)
      expect(['public', 'private']).toContain(result.cacheScope)
    }
    // DiscoverResult and ListToolsResult are CacheableResults in 2026-07-28.
    cacheable((await send(1, 'server/discover')).result)
    const list = (await send(2, 'tools/list')).result
    cacheable(list)
    expect(list.tools).toHaveLength(10)
    expect(list.tools.every(t => typeof t.name === 'string' && t.inputSchema?.type === 'object')).toBe(true)
    const call = (await send(3, 'tools/call', { name: 'sstim_list_releases', arguments: {} })).result
    expect(call.resultType).toBe('complete')
    expect(Array.isArray(call.content)).toBe(true)
    expect((await send(4, 'ping')).result.resultType).toBe('complete')
    // Initialize-based clients get the 2025 shape plus the two cache hints, which the 2025
    // schema allows: a proxy that reaches this server over the 2025 handshake (mcp-proxy's
    // default, which Glama runs) passes the list to 2026 clients, and they require the hints.
    const legacy = makeDispatcher(mock, feedback)
    await legacy({ jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-11-25', clientInfo: { name: 'test', version: '1' }, capabilities: {} } })
    await legacy({ jsonrpc: '2.0', method: 'notifications/initialized' })
    const old = (await legacy({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).result
    expect(old.tools).toHaveLength(10)
    expect(old.ttlMs).toBe(0)
    expect(old.cacheScope).toBe('public')
    expect(old.resultType).toBeUndefined()
  })
  it('responds over actual newline-delimited stdio without diagnostic stdout', async () => {
    const child = spawn(process.execPath, [new URL('./server.mjs', import.meta.url).pathname], {
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const reader = createInterface({ input: child.stdout, crlfDelay: Infinity })
    const responses = []
    reader.on('line', line => responses.push(JSON.parse(line)))
    const send = value => child.stdin.write(JSON.stringify(value) + '\n')
    try {
      send({ jsonrpc: '2.0', id: 1, method: 'initialize',
        params: { protocolVersion: '2025-11-25', capabilities: {},
          clientInfo: { name: 'test', version: '1' } } })
      send({ jsonrpc: '2.0', method: 'notifications/initialized' })
      send({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
      child.stdin.end()
      await Promise.race([
        once(child, 'close'),
        new Promise((_, reject) => setTimeout(() => reject(new Error('stdio server timeout')), 5000)),
      ])
      expect(responses.map(x => x.id)).toEqual([1, 2])
      expect(responses[1].result.tools.length).toBe(10)
    } finally {
      if (child.exitCode === null) child.kill()
      reader.close()
    }
  })
})

// The miniature Concept Reference API both clients are tested against, and the
// rankings the Python client wrote for it: matching them is what proves the
// MCP server, @sstim/core and the Python client rank alike.
const FIXTURE_ROOT = new URL('../fixtures/api/v1/', import.meta.url)
const FIXTURE_API = 'https://fixture.test/api/v1/'
const EXPECTED = JSON.parse(readFileSync(new URL('../fixtures/terms-search.json', import.meta.url), 'utf8'))
const fixtureClient = () => createConceptClient({
  apiBase: FIXTURE_API,
  fetchImpl: async url => {
    try {
      const body = readFileSync(new URL(url.href.slice(FIXTURE_API.length), FIXTURE_ROOT), 'utf8')
      return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } })
    } catch {
      return new Response('Not found', { status: 404 })
    }
  },
})

describe('ranking shared with the Python client and @sstim/core', () => {
  it('orders every case exactly as terms-search.json records', async () => {
    const c = fixtureClient()
    for (const { query, kind, includeDeprecated, expected } of EXPECTED.cases) {
      const found = await c.searchConcepts({ query, kind, includeDeprecated, limit: 20 })
      expect(found.results.map(r => r.curie), query).toEqual(expected)
    }
  })
})

describe('sstim_compare_releases', () => {
  it('reports a changed definition, an added term and an unchanged one', async () => {
    const c = fixtureClient()
    const changed = await c.compareConcept({ identifier: 'sstim-v:gamma40', from: '9.9.8' })
    expect(changed).toMatchObject({ to: '9.9.9', status: 'changed' })
    expect(changed.changes.definitions.before[0].value).toBe('A 40 Hz target.')
    expect(Object.keys(changed.changes)).not.toContain('version')
    const added = await c.compareConcept({ identifier: 'sstim-v:techGamma40Auditory', from: '9.9.8', to: '9.9.9' })
    expect(added.status).toBe('added')
    const same = await c.compareConcept({ identifier: 'sstim-v:gamma', from: '9.9.8' })
    expect(same).toMatchObject({ status: 'unchanged', changes: {} })
    const removed = await c.compareConcept({ identifier: 'sstim-v:draftConcept', from: '9.9.8' })
    expect(removed).toMatchObject({ status: 'removed', iri: 'https://w3id.org/sstim/vocab#draftConcept' })
    await expect(c.compareConcept({ identifier: 'sstim-v:nothing', from: '9.9.8' }))
      .rejects.toThrow('either release')
    await expect(c.compareConcept({ identifier: 'sstim-v:gamma', from: '1.0.0' }))
      .rejects.toThrow('Unsupported SSTIM release')
  })

  it('reads forwards in time: a reversed pair is refused, not reported backwards', async () => {
    const c = fixtureClient()
    await expect(c.compareConcept({ identifier: 'sstim-v:techGamma40Auditory', from: '9.9.9', to: '9.9.8' }))
      .rejects.toThrow('from must be the earlier release')
    expect((await c.compareConcept({ identifier: 'sstim-v:gamma', from: '9.9.9', to: '9.9.9' })).status)
      .toBe('unchanged')
  })
})

describe('sstim_validate', () => {
  // Offline: the validator resolves the frozen manifest in this repository.
  const MANIFEST = new URL('../../static/ontology/0.21.0/manifest.json', import.meta.url).pathname
  const offline = createValidatorClient({
    load: async () => {
      const core = await import('../sstim-js/src/index.js')
      return { ...core, validate: (quads, options) => core.validate(quads, { ...options, manifest: MANIFEST }) }
    },
  })
  const example = readFileSync(new URL('../../examples/01-stimulus-core.ttl', import.meta.url), 'utf8')

  it('validates Turtle against a profile through the dispatcher', async () => {
    const dispatch = makeDispatcher(undefined, undefined, offline)
    await dispatch({ jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2025-11-25', capabilities: {} } })
    await dispatch({ jsonrpc: '2.0', method: 'notifications/initialized' })
    const reply = await dispatch({ jsonrpc: '2.0', id: 2, method: 'tools/call',
      params: { name: 'sstim_validate', arguments: { turtle: example, profile: 'core' } } })
    expect(reply.result.isError).toBe(false)
    expect(reply.result.structuredContent).toMatchObject({ ok: true, profile: 'core', release: '0.21.0' })
    const wrong = await offline.validate({ turtle: example, profile: 'kernel' })
    expect(wrong.ok).toBe(false)
  }, 60_000)

  it('never reads a local file, whatever the text', async () => {
    // validate() reads a newline-free string as a path; the tool parses first.
    await expect(offline.validate({ turtle: '/etc/passwd' })).rejects.toThrow('not valid Turtle')
    await offline.validate({ turtle: '/etc/passwd' }).catch(error => {
      expect(error.message).not.toContain('root:')
    })
  })

  it('says how to add @sstim/core when it is missing', async () => {
    const missing = createValidatorClient({ load: async () => { throw new Error('not installed') } })
    await expect(missing.validate({ turtle: example })).rejects.toThrow('npx -y -p @sstim/core -p @sstim/mcp sstim-mcp')
    await expect(missing.validate({ turtle: example, profile: 'everything' })).rejects.toThrow('Unknown profile')
  })
})

describe('--about and --version', () => {
  const run = flag => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [new URL('./server.mjs', import.meta.url).pathname, flag])
    let out = ''
    child.stdout.on('data', chunk => { out += chunk })
    child.on('error', reject)
    child.on('close', code => resolve({ code, out }))
  })
  it('names the Community Group first and the sponsor last, and exits', async () => {
    const { code, out } = await run('--about')
    expect(code).toBe(0)
    expect(out.indexOf('Community')).toBeLessThan(out.indexOf('BioSynCare'))
    expect(out).toContain('this implies no W3C endorsement of BioSynCare')
    expect(about()).toBe(out.trimEnd())
    const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
    expect((await run('--version')).out.trim()).toBe(version)
  })
})
