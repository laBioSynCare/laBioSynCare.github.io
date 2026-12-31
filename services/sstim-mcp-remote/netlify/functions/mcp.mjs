// Public read-only SSTIM reference: no account, write tool, or ontology mutation.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { createConceptClient } from '@sstim/mcp/client'
import { getStore } from '@netlify/blobs'
import { z } from 'zod'
import { STORE, recordUsage, usageEvents } from '../../src/usage.mjs'
import { createDirectoryClient } from '../../src/directory.mjs'
import { withWordSearch } from '../../src/conceptWords.mjs'

// The hosted entry's own version: 0.4.0 added directory search. The concept
// tools still come from the pinned @sstim/mcp 0.3.1 client; a phrase it finds
// in no term is then tried word by word (src/conceptWords.mjs).
const serverInfo = { name: 'sstim-reference', version: '0.4.0' }
const source = withWordSearch(createConceptClient())
const directorySource = createDirectoryClient()
// Directory search (ADR 0076), switched on 2026-12-17 together with new
// ChatGPT and Claude plugin versions that describe it. Turning it off again
// is this one line; the live smoke checks the public tool list either way.
export const DIRECTORY_TOOL_LIVE = true
// Human-readable titles support Anthropic directory review and other MCP clients.
const TOOL_TITLES = {
  sstim_list_releases: 'List SSTIM releases',
  sstim_search_concepts: 'Search SSTIM concepts',
  sstim_get_concept: 'Get an SSTIM concept',
  sstim_prepare_feedback: 'Prepare SSTIM feedback link',
  sstim_search_directory: 'Search the SSTIM directory',
}
const readAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: true,
  idempotentHint: true,
}
function register(server, name, description, inputSchema, run) {
  const title = TOOL_TITLES[name]
  server.registerTool(name, {
    title,
    description,
    inputSchema,
    annotations: { ...readAnnotations, title },
  }, async (args) => {
    try {
      const data = await run(args)
      return { content: [{ type: 'text', text: JSON.stringify(data) }],
        structuredContent: data }
    } catch (error) {
      // Tool errors are not protocol errors; do not disclose stack traces.
      return { isError: true,
        content: [{ type: 'text', text: String(error?.message ?? 'SSTIM lookup failed') }] }
    }
  })
}
export function buildServer(client = source, {
  directory = directorySource, directoryTool = DIRECTORY_TOOL_LIVE,
} = {}) {
  const server = new McpServer(serverInfo)
  register(server, 'sstim_list_releases',
    'Read-only: list frozen SSTIM ontology releases and their provenance. Queries the public Concept Reference API; never modifies data.',
    {}, () => client.listReleases())
  register(server, 'sstim_search_concepts',
    'Read-only: search released SSTIM sensory stimulation terminology by label, identifier or definition. Returns release-qualified source terms; not proof of clinical efficacy.',
    {
      query: z.string().min(2).max(160).describe('Search phrase, minimum 2 characters'),
      release: z.string().regex(/^\d+\.\d+\.\d+$/).optional().describe('Optional frozen release, e.g. 0.19.0'),
      kind: z.enum(['class', 'property', 'concept']).optional(),
      limit: z.number().int().min(1).max(20).default(10),
      includeDeprecated: z.boolean().default(false),
    }, (args) => client.searchConcepts(args))
  register(server, 'sstim_get_concept',
    'Read-only: retrieve an exact released term with definitions, mappings, declared relations and source provenance. Use a CURIE or IRI obtained from search.',
    {
      identifier: z.string().min(1).max(1024).describe('Exact SSTIM CURIE or IRI'),
      release: z.string().regex(/^\d+\.\d+\.\d+$/).optional(),
    }, (args) => client.getConcept(args))
  register(server, 'sstim_prepare_feedback',
    'Read-only: construct a reviewable contribution-page URL for a term or missing-knowledge suggestion. Nothing is saved or submitted; user reviews any public issue.',
    {
      identifier: z.string().min(1).max(1024).optional(),
      release: z.string().regex(/^\d+\.\d+\.\d+$/).optional(),
    }, async (args) => {
      const feedback = await client.prepareFeedback(args)
      // The pinned 0.3.1 client returns the resolved release alongside its URL.
      if (!feedback.release) return feedback
      const url = new URL(feedback.url)
      url.searchParams.set('release', feedback.release)
      return { ...feedback, url: url.href }
    })
  if (directoryTool) {
    register(server, 'sstim_search_directory',
      'Read-only: search SSTIM\'s public directory of the sensory stimulation field (companies, products, laboratories, people, societies, standards, open tools) and its implementation records, each with a profile page. A listing is not endorsement, ranking or conformance; results are ordered by match, then name. A record identifies a product; it does not state what the product delivers or how well it works.',
      {
        query: z.string().max(160).optional().describe('Words to match in names and summaries, e.g. "40 Hz light" or "binaural app"; omit to list'),
        kind: z.string().max(40).optional().describe('Optional: company, product, lab, person, organization, standard or project'),
        modality: z.string().max(40).optional().describe('Optional: auditory, visual, tactile, olfactory, vestibular, multisensory, electrical, magnetic, light or feedback'),
        withRecord: z.boolean().default(false).describe('Only items with a committed SSTIM implementation record'),
        limit: z.number().int().min(1).max(20).default(10),
      }, (args) => directory.searchDirectory(args))
  }
  return server
}

// Aggregate usage counts only (ADR 0069); outside Netlify there is no store and nothing is counted.
function netlifyUsageStore() {
  try {
    return getStore({ name: STORE })
  } catch {
    return null
  }
}

export function createHandler({
  usageStore = netlifyUsageStore, conceptClient = source, clock = () => performance.now(),
  directoryClient = directorySource, directoryTool = DIRECTORY_TOOL_LIVE,
} = {}) {
  return async function handler(request, context) {
    if (request.method !== 'POST') {
      return new Response('Use MCP Streamable HTTP POST', {
        status: 405, headers: { Allow: 'POST' },
      })
    }
    // Block cross-origin browser requests; normal server-to-server clients have no Origin.
    const origin = request.headers.get('origin')
    if (origin && origin !== new URL(request.url).origin) {
      return new Response('Origin not permitted', { status: 403 })
    }
    const declaredLength = Number(request.headers.get('content-length') ?? 0)
    if (!Number.isFinite(declaredLength) || declaredLength < 0 || declaredLength > 1_048_576) {
      return new Response('MCP request too large', { status: 413 })
    }
    // A copy for counting: the transport reads the original body.
    const requestText = await request.clone().text().catch(() => '')
    const server = buildServer(conceptClient, { directory: directoryClient, directoryTool })
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    })
    let response
    let responseText = ''
    let elapsedMs
    try {
      await server.connect(transport)
      const started = clock()
      response = await transport.handleRequest(request)
      elapsedMs = clock() - started
      responseText = await response.clone().text().catch(() => '')
    } finally {
      // Do not close before handleRequest finishes; transport owns response framing.
      await transport.close()
      await server.close()
    }
    // Netlify geolocates the connection; only the two-letter country is kept.
    const events = usageEvents({
      requestText, responseText, elapsedMs,
      userAgent: request.headers.get('user-agent'),
      country: context?.geo?.country?.code,
    })
    const store = events.length ? usageStore() : null
    if (store) {
      const counted = recordUsage(store, events)
      // Let the count finish after the response is sent where the platform allows it.
      if (typeof context?.waitUntil === 'function') context.waitUntil(counted)
      else await counted
    }
    return response
  }
}

export default createHandler()

export const config = {
  path: '/mcp',
  rateLimit: { windowSize: 60, windowLimit: 60, aggregateBy: ['ip', 'domain'] },
}
