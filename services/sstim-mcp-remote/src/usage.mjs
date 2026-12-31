// Aggregate usage counts for the hosted SSTIM MCP endpoint (ADR 0069, extended
// by ADR 0070).
//
// One counted JSON-RPC request becomes one tiny blob in the `sstim-mcp-usage`
// Netlify Blobs store, and the blob's key is the whole record:
//
//   v2/<UTC day>/<method>/<tool>/<outcome>/<client>/<country>/<speed>/<matches>/<term>/<random id>
//
//   method   initialize | tools-list | tools-call, another MCP method from a
//            fixed list with `/` written as `-` (resources-list, prompts-list,
//            ping, ...), or other
//   tool     one of the tool names below, `unknown`, or `-` for other methods
//   outcome  ok | error
//   client   the name the client software gives itself: MCP clientInfo.name on
//            initialize, otherwise the first word of its User-Agent header;
//            lower case, [a-z0-9.-], at most 40 characters
//   country  ISO 3166-1 alpha-2 code Netlify's geolocation gives the
//            connection, or `-`; the address itself never reaches this code
//   speed    how long the endpoint took: under-0.25s | 0.25-1s | 1-3s | over-3s
//   matches  searches only: how many terms matched, 0 | 1-4 | 5-19 | 20-or-more;
//            for a directory search, how many items
//   term     the SSTIM term that a successful lookup, feedback link or search
//            (its top hit) returned, as the catalog names it (CURIE, else IRI),
//            URI-encoded; never what the user typed. A directory search
//            records none: which entry came up is not counted
//
// Nothing else is kept: no IP address, no User-Agent string, no tool
// arguments, no search text, no other part of a result, no session or request
// identifier. Notifications are not counted. Keys written before ADR 0070,
// `v1/<day>/<method>/<tool>/<outcome>/<client>/<id>`, are still read.

export const STORE = 'sstim-mcp-usage'
export const TOOLS = new Set([
  'sstim_list_releases', 'sstim_search_concepts', 'sstim_get_concept', 'sstim_prepare_feedback',
  'sstim_search_directory',
])
const ADR = 'https://github.com/w3c-cg/sstim/blob/main/docs/decisions/'
export const ABOUT = {
  endpoint: 'https://sstim-mcp.netlify.app/mcp',
  counts: 'One per JSON-RPC request, by UTC day, method, tool, outcome and client software name; with the country Netlify geolocates the connection to, a response-time band, for searches a band of how many terms matched, and the SSTIM term that a successful lookup, feedback link or search returned. Notifications are not counted.',
  privacy: 'No IP address, User-Agent string, search text, tool argument or identifier is stored. Client names are what the software reports about itself; terms are catalog identifiers taken from responses, never what a user typed.',
  ownChecks: 'Clients named sstim-* are SSTIM\'s own tests and live checks. byDay includes them; the window summaries leave them out.',
  countryCaveat: 'ChatGPT and Claude call from their own servers, so for their traffic the country is the provider\'s, not the user\'s.',
  decision: ADR + '0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md',
  extendedBy: ADR + '0070-usage-counts-record-terms-matches-speed-and-country.md',
}
const METHODS = { initialize: 'initialize', 'tools/list': 'tools-list', 'tools/call': 'tools-call' }
// Requests a client may send a server under the MCP specification. Only these
// names are recorded; anything else is `other`, so a key never holds free text.
const KNOWN_METHODS = new Set([
  'server/discover', 'ping', 'resources/list', 'resources/templates/list', 'resources/read',
  'resources/subscribe', 'resources/unsubscribe', 'prompts/list', 'prompts/get',
  'completion/complete', 'logging/setLevel', 'tasks/get', 'tasks/list',
  'tasks/result', 'tasks/cancel',
])

// Software people use interactively, by the client name it reports (ADR 0071). A curated
// list: it misses tools it does not name, a bot can borrow a name, and it cannot tell a
// person from an automated run of the same software. Anything else counts as automated.
export const PEOPLE_CLIENTS = [
  ['ChatGPT', /^openai-mcp$/],
  ['Claude', /^claude-(ai|user|desktop)$/],
  ['Claude Code', /^claude-code$/],
  ['Cursor', /^cursor(-vscode)?$/],
  ['VS Code', /^(visual-studio-code|vscode)(-[a-z0-9.-]+)?$/],
  ['GitHub Copilot', /^(github-copilot|copilot)(-[a-z0-9.-]+)?$/],
  ['Windsurf', /^windsurf(-[a-z0-9.-]+)?$/],
  ['Zed', /^zed(-[a-z0-9.-]+)?$/],
  ['Codex', /^codex(-mcp-client|-cli)?$/],
  ['Gemini CLI', /^gemini-cli(-[a-z0-9.-]+)?$/],
  ['Continue', /^continue(-client)?$/],
  ['Cline', /^cline$/],
  ['Goose', /^goose$/],
  ['LibreChat', /^librechat$/],
  ['LM Studio', /^lm-studio$/],
  ['mcp-remote', /^mcp-remote$/],
]

/** ours (sstim-*), people (a PEOPLE_CLIENTS name) or automated. */
export function clientKind(name) {
  if (String(name).startsWith('sstim-')) return 'ours'
  return PEOPLE_CLIENTS.some(([, pattern]) => pattern.test(name)) ? 'people' : 'automated'
}

/** The recorded name of a JSON-RPC method. */
export function methodName(method) {
  if (METHODS[method]) return METHODS[method]
  return KNOWN_METHODS.has(method) ? method.replace(/\//g, '-').toLowerCase() : 'other'
}
const MAX_BODY = 1_048_576
const MAX_PER_DAY = 50_000
const MAX_TERM_SEGMENT = 300
const TOP_TERMS = 50
const DAY_MS = 86_400_000
const SSTIM_IRI = /^https:\/\/w3id\.org\/sstim(?:[/#]|$)/
const CURIE = /^[a-z][a-z0-9-]{0,30}:[A-Za-z0-9_.-]{1,120}$/

/** A software name, never free text: lower case, [a-z0-9.-], at most 40 characters. */
export function clientName(value) {
  const name = String(value ?? '').toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 40)
    .replace(/[-.]+$/, '')
  return name || 'unknown'
}

/** The first product token of a User-Agent: "OpenAI-MCP/1.0 (x)" gives "openai-mcp". */
export function userAgentClient(userAgent) {
  return clientName(String(userAgent ?? '').trim().split(/[\s/]/, 1)[0])
}

/** A two-letter country code, or `-`. */
export function countryCode(code) {
  return typeof code === 'string' && /^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : '-'
}

export function speedBand(ms) {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) return '-'
  if (ms < 250) return 'under-0.25s'
  if (ms < 1000) return '0.25-1s'
  if (ms < 3000) return '1-3s'
  return 'over-3s'
}

export function matchBand(n) {
  if (!Number.isInteger(n) || n < 0) return '-'
  if (n === 0) return '0'
  if (n < 5) return '1-4'
  if (n < 20) return '5-19'
  return '20-or-more'
}

// The prefixes the released catalog writes CURIEs with.
const PREFIXES = [
  ['https://w3id.org/sstim#', 'sstim:'],
  ['https://w3id.org/sstim/vocab#', 'sstim-v:'],
  ['https://w3id.org/sstim/exposure#', 'sstim-ex:'],
  ['https://w3id.org/sstim/ecosystem#', 'sstim-eco:'],
]

/** An SSTIM IRI as its CURIE, so one term is one line in the read-out. */
function shortTerm(term) {
  const [base, prefix] = PREFIXES.find(([iri]) => term.startsWith(iri)) ?? []
  const curie = base ? prefix + term.slice(base.length) : ''
  return CURIE.test(curie) ? curie : term
}

/** A term the released catalog returned, as it names it; anything else is `-`. */
export function catalogTerm(term) {
  const iri = typeof term?.iri === 'string' ? term.iri : ''
  if (!SSTIM_IRI.test(iri)) return '-'
  if (typeof term.curie === 'string' && CURIE.test(term.curie)) return term.curie
  return iri.length <= 200 ? shortTerm(iri) : '-'
}

export function utcDay(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

function messages(text) {
  if (typeof text !== 'string' || !text || text.length > MAX_BODY) return []
  try {
    const parsed = JSON.parse(text)
    return (Array.isArray(parsed) ? parsed : [parsed]).filter(m => m && typeof m === 'object')
  } catch {
    return []
  }
}

const hasId = m => m.id !== undefined && m.id !== null

function toolFacts(tool, data) {
  if (tool === 'sstim_search_concepts') {
    const results = Array.isArray(data?.results) ? data.results : null
    return {
      matches: matchBand(Number.isInteger(data?.totalMatches) ? data.totalMatches : results?.length),
      term: results?.length ? catalogTerm(results[0]) : '-',
    }
  }
  if (tool === 'sstim_get_concept') return { matches: '-', term: catalogTerm(data?.term) }
  if (tool === 'sstim_prepare_feedback') return { matches: '-', term: catalogTerm(data?.iri ? { iri: data.iri } : null) }
  if (tool === 'sstim_search_directory') {
    return { matches: Number.isInteger(data?.total) ? matchBand(data.total) : '-', term: '-' }
  }
  return { matches: '-', term: '-' }
}

/**
 * The usage events of one HTTP exchange: one per JSON-RPC request in the
 * body, with its outcome and facts read from the matching response.
 */
export function usageEvents({ requestText, responseText, userAgent, country, elapsedMs, day = utcDay() }) {
  const requests = messages(requestText).filter(m => typeof m.method === 'string' && hasId(m))
  if (!requests.length) return []
  const responses = new Map()
  for (const r of messages(responseText)) {
    if (hasId(r)) responses.set(JSON.stringify(r.id), r)
  }
  const init = requests.find(m => m.method === 'initialize')
  const reported = init?.params?.clientInfo?.name
  const client = typeof reported === 'string' ? clientName(reported) : userAgentClient(userAgent)
  const where = countryCode(country)
  const speed = speedBand(elapsedMs)
  return requests.map(m => {
    const method = methodName(m.method)
    const tool = method !== 'tools-call' ? '-' : (TOOLS.has(m.params?.name) ? m.params.name : 'unknown')
    const response = responses.get(JSON.stringify(m.id))
    const outcome = response && !response.error && !response.result?.isError ? 'ok' : 'error'
    const facts = method === 'tools-call' && outcome === 'ok'
      ? toolFacts(tool, response.result?.structuredContent)
      : { matches: '-', term: '-' }
    return { day, method, tool, outcome, client, country: where, speed, ...facts }
  })
}

export function usageKey(event, id = crypto.randomUUID()) {
  const term = encodeURIComponent(event.term ?? '-')
  return ['v2', event.day, event.method, event.tool, event.outcome, event.client,
    event.country ?? '-', event.speed ?? '-', event.matches ?? '-',
    term.length <= MAX_TERM_SEGMENT ? term : '-', id].join('/')
}

export function parseUsageKey(key) {
  const parts = String(key).split('/')
  const [version, day, method, tool, outcome, client] = parts
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '') || !client) return null
  if (version === 'v1') return { day, method, tool, outcome, client, country: '-', speed: '-', matches: '-', term: '-' }
  if (version !== 'v2' || parts.length < 11) return null
  // The store lists a key decoded, so an IRI written as one segment comes back
  // as several: the term is everything between the ninth slash and the id.
  let term
  try { term = shortTerm(decodeURIComponent(parts.slice(9, -1).join('/'))) } catch { term = '-' }
  return { day, method, tool, outcome, client, country: parts[6], speed: parts[7], matches: parts[8], term }
}

/** Store one blob per event. Never throws: counting must not break a request. */
export async function recordUsage(store, events) {
  if (!store || !events.length) return
  await Promise.allSettled(events.map(event => store.set(usageKey(event), '1')))
}

const tally = (map, key) => map.set(key, (map.get(key) ?? 0) + 1)
const ranked = (map, name, top = Infinity) => [...map]
  .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
  .slice(0, top).map(([value, n]) => ({ [name]: value, n }))

/**
 * Daily counts for the last `days` UTC days, newest last, and summaries of the
 * whole window. Summaries leave out SSTIM's own clients (sstim-*) and are
 * published one dimension at a time, never crossed with each other.
 */
export async function summarize(store, { days = 30, today = utcDay() } = {}) {
  const span = Math.min(Math.max(Math.trunc(Number(days)) || 30, 1), 90)
  const end = Date.parse(today + 'T00:00:00Z')
  const dayList = Array.from({ length: span }, (_, i) => utcDay(new Date(end - (span - 1 - i) * DAY_MS)))
  const listed = await Promise.all(dayList.flatMap(day =>
    ['v1', 'v2'].map(version => store.list({ prefix: `${version}/${day}/` }))))
  const totals = {}
  const byDay = []
  const countries = new Map(), speed = new Map(), searchMatches = new Map()
  const lookups = new Map(), searchTopHits = new Map(), feedbackTerms = new Map()
  // Probable people (ADR 0071): window-level only, never crossed with country or day-by-term.
  const people = {
    clients: new Map(), totals: {}, perDay: new Map(), matches: new Map(),
    lookups: new Map(), searchTopHits: new Map(), feedbackTerms: new Map(),
  }
  dayList.forEach((day, i) => {
    const blobs = [...(listed[2 * i]?.blobs ?? []), ...(listed[2 * i + 1]?.blobs ?? [])]
    const counts = new Map()
    for (const { key } of blobs.slice(0, MAX_PER_DAY)) {
      const e = parseUsageKey(key)
      if (!e || e.day !== day) continue
      tally(counts, [e.method, e.tool, e.outcome, e.client].join(' '))
      totals[e.method] = (totals[e.method] ?? 0) + 1
      if (e.client.startsWith('sstim-')) continue
      if (e.country !== '-') tally(countries, e.country)
      if (e.speed !== '-') tally(speed, e.speed)
      if (e.matches !== '-') tally(searchMatches, e.matches)
      if (e.term !== '-') {
        if (e.tool === 'sstim_get_concept') tally(lookups, e.term)
        else if (e.tool === 'sstim_search_concepts') tally(searchTopHits, e.term)
        else if (e.tool === 'sstim_prepare_feedback') tally(feedbackTerms, e.term)
      }
      if (clientKind(e.client) !== 'people') continue
      tally(people.clients, e.client)
      tally(people.perDay, day)
      people.totals[e.method] = (people.totals[e.method] ?? 0) + 1
      if (e.matches !== '-') tally(people.matches, e.matches)
      if (e.term !== '-') {
        if (e.tool === 'sstim_get_concept') tally(people.lookups, e.term)
        else if (e.tool === 'sstim_search_concepts') tally(people.searchTopHits, e.term)
        else if (e.tool === 'sstim_prepare_feedback') tally(people.feedbackTerms, e.term)
      }
    }
    if (!counts.size) return
    byDay.push({
      day,
      ...(blobs.length > MAX_PER_DAY ? { truncated: true } : {}),
      counts: [...counts].map(([k, n]) => {
        const [method, tool, outcome, client] = k.split(' ')
        return { method, tool, outcome, client, n }
      }).sort((a, b) => b.n - a.n || a.client.localeCompare(b.client)),
    })
  })
  return {
    since: dayList[0], until: dayList.at(-1), totals,
    countries: ranked(countries, 'country'),
    speed: ranked(speed, 'band'),
    searchMatches: ranked(searchMatches, 'band'),
    lookups: ranked(lookups, 'term', TOP_TERMS),
    searchTopHits: ranked(searchTopHits, 'term', TOP_TERMS),
    feedbackTerms: ranked(feedbackTerms, 'term', TOP_TERMS),
    probablePeople: {
      about: 'Calls from clients whose names match software people use interactively: ' +
        PEOPLE_CLIENTS.map(([label]) => label).join(', ') + '. A curated list: it misses tools it does ' +
        'not name, a bot can borrow a name, and it cannot tell a person from an automated run of the ' +
        'same software. Window totals only, never crossed with country or with day and term.',
      decision: ADR + '0071-usage-read-out-separates-probable-people.md',
      clients: ranked(people.clients, 'client'),
      totals: people.totals,
      perDay: [...people.perDay].map(([day, n]) => ({ day, n })),
      searchMatches: ranked(people.matches, 'band'),
      lookups: ranked(people.lookups, 'term', TOP_TERMS),
      searchTopHits: ranked(people.searchTopHits, 'term', TOP_TERMS),
      feedbackTerms: ranked(people.feedbackTerms, 'term', TOP_TERMS),
    },
    byDay,
  }
}
