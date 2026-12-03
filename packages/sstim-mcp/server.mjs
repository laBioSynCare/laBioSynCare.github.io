#!/usr/bin/env node
// Read-only concept access plus consent-gated proposal intake for both 2026-07-28 stateless requests
// and 2025-era initialize-based sessions over stdio.
// One JSON-RPC message per line; public issue submissions require operator consent and GitHub token.
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import { createConceptClient, DEFAULT_API_BASE } from './client.mjs'
import { createContributionClient, KINDS } from './contribution.mjs'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
const info = { name: 'sstim-reference', version }
const MODERN = '2026-07-28'
const legacyVersions = new Set(['2025-11-25', '2025-06-18', '2024-11-05'])
const VERSION_META = 'io.modelcontextprotocol/protocolVersion'
const CAPABILITIES_META = 'io.modelcontextprotocol/clientCapabilities'
const SERVER_META = 'io.modelcontextprotocol/serverInfo'
const client = createConceptClient({
  apiBase: process.env.SSTIM_MCP_API_BASE || DEFAULT_API_BASE,
})

const contributionProperties = {
  kind: { type:'string', enum:KINDS, description:'Kind of proposed improvement or research need' },
  stance: { type:'string', enum:['observed','inferred','hypothesis','request'],
    description:'Epistemic status of the proposed assertion' },
  title: { type:'string', description:'Concise proposal title (max 140 characters)' },
  description: { type:'string', description:'What is wrong, needed, or proposed (max 4000 characters)' },
  evidence: { type:'string', description:'Source URLs, citations, counterexamples or supporting details (not automatically verified)' },
  reproduction: { type:'string', description:'Reproduction steps, observed behavior or specific use case' },
  targetIri: { type:'string', description:'Optional affected public HTTPS term/resource IRI' },
  release: { type:'string', description:'Optional frozen SSTIM ontology release x.y.z' },
}
const contributions = createContributionClient()
const PROFILES = ['kernel', 'core', 'core-plus', 'full']
const MAX_TURTLE_BYTES = 500_000

/**
 * Validation through @sstim/core, an optional dependency: npm installs it by
 * default, and a server installed without it still runs every other tool and
 * says how to add it. The text is parsed to quads before validation, so no
 * input can make the validator read a local file.
 */
export function createValidatorClient({ load = () => import('@sstim/core') } = {}) {
  return {
    async validate({ turtle, profile = 'core', release } = {}) {
      if (typeof turtle !== 'string' || !turtle.trim()) throw new Error('turtle must be non-empty Turtle text')
      if (Buffer.byteLength(turtle, 'utf8') > MAX_TURTLE_BYTES) throw new Error('turtle exceeds 500 KB')
      if (!PROFILES.includes(profile)) throw new Error('Unknown profile: ' + profile)
      if (release !== undefined && !/^\d+\.\d+\.\d+$/.test(release)) throw new Error('release must be X.Y.Z')
      let core
      try {
        core = await load()
      } catch {
        throw new Error('sstim_validate needs @sstim/core, an optional dependency of this server that is not ' +
          'installed here. Install it beside @sstim/mcp, or start the server with ' +
          '"npx -y -p @sstim/core -p @sstim/mcp sstim-mcp".')
      }
      const report = await core.validate(core.parseTurtle(turtle), { profile, version: release ?? null })
      const first = items => items.slice(0, 50).map(String)
      return {
        ok: report.ok,
        profile: report.profile,
        release: report.version,
        versionIri: report.versionIri,
        conforms: report.conforms,
        violations: first(report.violations),
        outsideProfile: first(report.undefined),
        mintedUnderSstim: first(report.minted),
        partial: report.partial,
        ...(report.partial ? {
          note: report.unevaluated + ' SHACL-SPARQL constraint(s) were not evaluated here; ' +
            'the Python client (pip install sstim) evaluates them.',
        } : {}),
      }
    },
  }
}
const validator = createValidatorClient()

/** What `sstim-mcp --about` prints: the Community Group first, the sponsor last. */
export function about() {
  return [
    '@sstim/mcp ' + info.version + ': the MCP server for SSTIM, the Sensory Stimulation Vocabulary.',
    '',
    'SSTIM is developed through the W3C Sensory Stimulation Vocabulary Community',
    'Group (https://www.w3.org/community/sstim/). Community Group work is not a W3C',
    'Recommendation.',
    '',
    '  Namespace   https://w3id.org/sstim',
    '  Cite        https://doi.org/10.5281/zenodo.21286974 (all releases)',
    '  Source      https://github.com/w3c-cg/sstim',
    '  Licences    Apache-2.0 for this server; SSTIM itself is CC BY 4.0',
    '',
    'Development of SSTIM and SSTIM Workbench is supported by BioSynCare',
    '(https://biosyncare.com); this implies no W3C endorsement of BioSynCare.',
  ].join('\n')
}

const tools = [
  {
    name: 'sstim_list_releases',
    description: 'List supported frozen SSTIM ontology releases and the latest published release. Read-only.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'sstim_search_concepts',
    description: 'Search the versioned SSTIM reference catalog by CURIE, IRI, label, alternate label, or definition. Returns exact canonical IRIs with source release; not scientific evidence.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        query: { type: 'string', description: 'Search phrase, at least 2 characters' },
        release: { type: 'string', description: 'Frozen release, for example 0.21.0; defaults to latest' },
        kind: { type: 'string', enum: ['class', 'property', 'concept'] },
        limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
        includeDeprecated: { type: 'boolean', default: false },
      },
      required: ['query'],
    },
  },
  {
    name: 'sstim_get_concept',
    description: 'Return a complete, exact released SSTIM term record with multilingual definitions, related IRIs, mappings and source provenance. Identifier must be IRI or CURIE from SSTIM catalog.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        identifier: { type: 'string', description: 'Exact term IRI or CURIE, e.g. sstim:Stimulation' },
        release: { type: 'string', description: 'Optional frozen release; defaults to latest' },
      },
      required: ['identifier'],
    },
  },
  {
    name: 'sstim_prepare_feedback',
    description: 'Create an SSTIM Contribution Bridge link for a user to review and voluntarily submit feedback. Does NOT submit, save or change anything. Never insert private chat text.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        identifier: { type: 'string', description: 'Optional exact term IRI or CURIE; leave empty for a missing-concept idea' },
        release: { type: 'string', description: 'Optional frozen release for term identity' },
      },
    },
  },
  {
    name: 'sstim_validate',
    description: 'Check an SSTIM description, given as Turtle, against a published profile: SHACL conformance to its shapes, every SSTIM term inside that profile, and nothing minted under the SSTIM namespace. Reports what fails and why; it does not assess any scientific claim. Full-profile results are partial here, because SHACL-SPARQL constraints are not evaluated.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        turtle: { type: 'string', description: 'The description to check, as Turtle text (up to 500 KB)' },
        profile: { type: 'string', enum: PROFILES, default: 'core' },
        release: { type: 'string', description: 'Frozen release, for example 0.21.0; defaults to latest' },
      },
      required: ['turtle'],
    },
  },
  {
    name: 'sstim_compare_releases',
    description: 'Compare one SSTIM term between two frozen releases and report what changed: labels, definitions, notations, relationships and deprecation. Read-only.',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        identifier: { type: 'string', description: 'Exact term IRI or CURIE, e.g. sstim-v:gamma40' },
        from: { type: 'string', description: 'The earlier frozen release, for example 0.20.0' },
        to: { type: 'string', description: 'The later frozen release; defaults to latest' },
      },
      required: ['identifier', 'from'],
    },
  },
  {
    name:'sstim_draft_contribution',
    description:'Draft a source-conscious proposal about stimuli, sensory perception, music/sound-based interventions, technology or the SSTIM reference. Never submits or validates claims.',
    inputSchema:{type:'object',additionalProperties:false,properties:contributionProperties,
      required:['kind','stance','title','description']},
  },
  {
    name:'sstim_list_contributions',
    description:'Read recent public SSTIM MCP contribution issues; open/closed status does not mean accepted/rejected science.',
    inputSchema:{type:'object',additionalProperties:false,properties:{
      state:{type:'string',enum:['open','closed','all']},
      limit:{type:'integer',minimum:1,maximum:20},
    }},
  },
  {
    name:'sstim_get_contribution',
    description:'Read one public SSTIM MCP contribution issue, including its unverified text and current GitHub issue state.',
    inputSchema:{type:'object',additionalProperties:false,properties:{
      number:{type:'integer',minimum:1},
    },required:['number']},
  },
  {
    name:'sstim_submit_contribution',
    description:'WRITE: create a PUBLIC GitHub issue containing the exact reviewed proposal. Requires explicit operator authorization for this submission and SSTIM_GITHUB_TOKEN. Does NOT modify canonical SSTIM knowledge.',
    inputSchema:{type:'object',additionalProperties:false,properties:{
      ...contributionProperties,
      approvedForPublicSubmission:{type:'boolean',description:'Must be true only after operator reviews and authorizes publishing this exact proposal publicly'},
    },required:['kind','stance','title','description','approvedForPublicSubmission']},
  },
].map(tool => ({ ...tool, annotations: {
  readOnlyHint: tool.name !== 'sstim_submit_contribution',
  destructiveHint:false,
  idempotentHint:tool.name !== 'sstim_submit_contribution',
  openWorldHint:true,
} }))

const commands = {
  sstim_list_releases: (_, c) => c.listReleases(),
  sstim_search_concepts: (args, c) => c.searchConcepts(args),
  sstim_get_concept: (args, c) => c.getConcept(args),
  sstim_prepare_feedback: (args, c) => c.prepareFeedback(args),
  sstim_validate: (args, c, g, v) => v.validate(args),
  sstim_compare_releases: (args, c) => c.compareConcept(args),
  sstim_draft_contribution: (args, c, g) => g.draftContribution(args),
  sstim_list_contributions: (args, c, g) => g.listContributions(args),
  sstim_get_contribution: (args, c, g) => g.getContribution(args),
  sstim_submit_contribution: (args, c, g) => g.submitContribution(args),
}

function validArguments(tool, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return false
  if (Object.keys(args).some(name => !Object.hasOwn(tool.inputSchema.properties, name))) return false
  for (const field of tool.inputSchema.required ?? []) {
    if (!Object.hasOwn(args, field)) return false
  }
  for (const [key, value] of Object.entries(args)) {
    const schema = tool.inputSchema.properties[key]
    if (schema.type === 'integer' && !Number.isInteger(value)) return false
    if (schema.type === 'string' && typeof value !== 'string') return false
    if (schema.type === 'boolean' && typeof value !== 'boolean') return false
    if (schema.enum && !schema.enum.includes(value)) return false
    if (schema.minimum !== undefined && value < schema.minimum) return false
    if (schema.maximum !== undefined && value > schema.maximum) return false
  }
  return true
}

/** Testable JSON-RPC dispatcher for modern stateless and legacy session clients.
 *
 * Modern requests carry protocolVersion and clientCapabilities in params._meta;
 * legacy requests establish a process-scoped session with initialize.
 * Canonical SSTIM data remains read-only. Proposal submissions go only to GitHub Issues.
 */
export function makeDispatcher(referenceClient = client, contributionClient = contributions,
  validatorClient = validator) {
  let ready = false
  let initialized = false

  return async function dispatch(input) {
    if (!input || input.jsonrpc !== '2.0' || typeof input.method !== 'string' ||
        (Object.hasOwn(input, 'id') &&
          !(typeof input.id === 'string' || Number.isSafeInteger(input.id)))) {
      return { jsonrpc: '2.0', id: input?.id ?? null,
        error: { code: -32600, message: 'Invalid JSON-RPC request' } }
    }
    const hasId = Object.hasOwn(input, 'id')
    if (!hasId) {
      if (input.method === 'notifications/initialized' && ready) initialized = true
      return null
    }
    const params = input.params
    const meta = params && typeof params === 'object' && !Array.isArray(params) &&
      params._meta && typeof params._meta === 'object' && !Array.isArray(params._meta)
        ? params._meta : {}
    const requestedVersion = meta[VERSION_META]
    const modern = requestedVersion !== undefined
    const reply = (result, useModern = modern) => ({
      jsonrpc: '2.0', id: input.id,
      result: useModern ? {
        ...result, resultType: 'complete', _meta: {
          ...(result._meta ?? {}), [SERVER_META]: info,
        },
      } : result,
    })
    const fail = (code, message, data) => ({
      jsonrpc: '2.0', id: input.id,
      error: { code, message, ...(data ? { data } : {}) },
    })

    if (input.method === 'initialize') {
      if (modern) return fail(-32601, 'initialize is not used by modern MCP clients')
      const offered = params?.protocolVersion
      if (typeof offered !== 'string') return fail(-32602, 'protocolVersion is required')
      ready = true
      initialized = false
      return reply({
        protocolVersion: legacyVersions.has(offered) ? offered : '2025-11-25',
        capabilities: { tools: { listChanged: false } },
        serverInfo: info,
      }, false)
    }

    if (modern) {
      if (requestedVersion !== MODERN) {
        return fail(-32022, 'Unsupported protocol version', {
          supported: [MODERN, ...legacyVersions], requested: requestedVersion,
        })
      }
      const capabilities = meta[CAPABILITIES_META]
      if (!capabilities || typeof capabilities !== 'object' || Array.isArray(capabilities)) {
        return fail(-32602, 'Modern MCP requires clientCapabilities in params._meta')
      }
      if (meta['io.modelcontextprotocol/clientInfo'] !== undefined) {
        const clientInfo = meta['io.modelcontextprotocol/clientInfo']
        if (!clientInfo || typeof clientInfo.name !== 'string' ||
          typeof clientInfo.version !== 'string') {
          return fail(-32602, 'Invalid clientInfo in params._meta')
        }
      }
    }

    if (input.method === 'server/discover') {
      if (!modern) return fail(-32601, 'Method not found')
      return reply({
        supportedVersions: [MODERN],
        capabilities: { tools: { listChanged: false } },
        instructions: 'Use search to find exact SSTIM IRIs, then get a release-pinned term with source provenance. Validate checks a Turtle description against a profile, and compare reports how a term changed between releases. Proposal tools can draft and read issues. Submission requires operator authorization and GitHub Issues write credentials; never modifies canonical reference.',
        ttlMs: 0,
        cacheScope: 'public',
      })
    }
    if (input.method === 'ping') {
      if (!modern && (!ready || !initialized)) return fail(-32000, 'Initialize the MCP session first')
      return reply({})
    }
    if (!modern && (!ready || !initialized)) {
      return fail(-32000, 'Initialize the MCP session first')
    }
    if (input.method === 'tools/list') {
      // In 2026-07-28 ListToolsResult is a CacheableResult: ttlMs and cacheScope are
      // required, and clients that validate (Glama's Inspector did) reject the list without them.
      // Legacy replies carry them too: proxies such as mcp-proxy (which Glama runs) reach this
      // server over the 2025 handshake by default and hand the result to 2026 clients as is.
      // The 2025 schema allows extra result fields, so 2025 clients are unaffected.
      return reply({ tools, ttlMs: 0, cacheScope: 'public' })
    }
    if (input.method === 'tools/call') {
      const name = params?.name
      const tool = tools.find(t => t.name === name)
      if (!tool) return fail(-32602, 'Unknown MCP tool')
      const args = params?.arguments ?? {}
      if (!validArguments(tool, args)) return fail(-32602, 'Invalid MCP tool arguments')
      try {
        const data = await commands[name](args, referenceClient, contributionClient, validatorClient)
        return reply({
          content: [{ type: 'text', text: JSON.stringify(data) }],
          structuredContent: data,
          isError: false,
        })
      } catch (error) {
        return reply({
          content: [{ type: 'text', text: String(error?.message ?? 'Tool failed') }],
          isError: true,
        })
      }
    }
    return fail(-32601, 'Method not found')
  }
}

export function serveStdio({ input = process.stdin, output = process.stdout } = {}) {
  const dispatch = makeDispatcher()
  const lines = createInterface({ input, crlfDelay: Infinity })
  lines.on('line', line => {
    if (!line.trim()) return
    if (Buffer.byteLength(line, 'utf8') > 1_048_576) {
      output.write(JSON.stringify({ jsonrpc: '2.0', id: null,
        error: { code: -32600, message: 'Message exceeds maximum length' } }) + '\n')
      return
    }
    let payload
    try { payload = JSON.parse(line) } catch {
      output.write(JSON.stringify({ jsonrpc: '2.0', id: null,
        error: { code: -32700, message: 'Parse error' } }) + '\n')
      return
    }
    dispatch(payload).then(response => {
      if (response !== null) output.write(JSON.stringify(response) + '\n')
    }).catch(() => {
      if (Object.hasOwn(payload ?? {}, 'id')) {
        output.write(JSON.stringify({ jsonrpc: '2.0', id: payload.id ?? null,
          error: { code: -32603, message: 'Internal error' } }) + '\n')
      }
    })
  })
  return lines
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Asked for by a person at a terminal, never during MCP use: stdout is the
  // protocol channel once the server runs.
  if (process.argv.includes('--version')) console.log(info.version)
  else if (process.argv.includes('--about')) console.log(about())
  else serveStdio()
}
