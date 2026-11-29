// Aggregate usage counts for the hosted SSTIM MCP endpoint (ADR 0069).
//
// One counted JSON-RPC request becomes one tiny blob in the `sstim-mcp-usage`
// Netlify Blobs store, and the blob's key is the whole record:
//
//   v1/<UTC day>/<method>/<tool>/<outcome>/<client>/<random id>
//
//   method   initialize | tools-list | tools-call | other
//   tool     one of the four tool names, `unknown`, or `-` for other methods
//   outcome  ok | error
//   client   the name the client software gives itself: MCP clientInfo.name on
//            initialize, otherwise the first word of its User-Agent header;
//            lower case, [a-z0-9.-], at most 40 characters
//
// Nothing else is kept: no IP address, no User-Agent string, no tool
// arguments, no results, no session or request identifier. Notifications are
// not counted.

export const STORE = 'sstim-mcp-usage'
export const TOOLS = new Set([
  'sstim_list_releases', 'sstim_search_concepts', 'sstim_get_concept', 'sstim_prepare_feedback',
])
export const ABOUT = {
  endpoint: 'https://sstim-mcp.netlify.app/mcp',
  counts: 'One per JSON-RPC request, by UTC day, method, tool, outcome and client software name. Notifications are not counted.',
  privacy: 'No IP address, User-Agent string, tool argument, result or identifier is stored. Client names are what the software reports about itself.',
  ownChecks: 'Clients named sstim-* are SSTIM\'s own tests and live checks.',
  decision: 'https://github.com/w3c-cg/sstim/blob/main/docs/decisions/0069-aggregate-usage-counts-for-the-hosted-mcp-endpoint.md',
}
const METHODS = { initialize: 'initialize', 'tools/list': 'tools-list', 'tools/call': 'tools-call' }
const MAX_BODY = 1_048_576
const MAX_PER_DAY = 50_000
const DAY_MS = 86_400_000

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

/**
 * The usage events of one HTTP exchange: one per JSON-RPC request in the
 * body, with its outcome read from the matching response.
 */
export function usageEvents({ requestText, responseText, userAgent, day = utcDay() }) {
  const requests = messages(requestText).filter(m => typeof m.method === 'string' && hasId(m))
  if (!requests.length) return []
  const outcomes = new Map()
  for (const r of messages(responseText)) {
    if (hasId(r)) outcomes.set(JSON.stringify(r.id), r.error || r.result?.isError ? 'error' : 'ok')
  }
  const init = requests.find(m => m.method === 'initialize')
  const reported = init?.params?.clientInfo?.name
  const client = typeof reported === 'string' ? clientName(reported) : userAgentClient(userAgent)
  return requests.map(m => {
    const method = METHODS[m.method] ?? 'other'
    const tool = method !== 'tools-call' ? '-' : (TOOLS.has(m.params?.name) ? m.params.name : 'unknown')
    const outcome = outcomes.get(JSON.stringify(m.id)) ?? 'error'
    return { day, method, tool, outcome, client }
  })
}

export function usageKey(event, id = crypto.randomUUID()) {
  return ['v1', event.day, event.method, event.tool, event.outcome, event.client, id].join('/')
}

export function parseUsageKey(key) {
  const [version, day, method, tool, outcome, client] = String(key).split('/')
  if (version !== 'v1' || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !client) return null
  return { day, method, tool, outcome, client }
}

/** Store one blob per event. Never throws: counting must not break a request. */
export async function recordUsage(store, events) {
  if (!store || !events.length) return
  await Promise.allSettled(events.map(event => store.set(usageKey(event), '1')))
}

/** Daily counts for the last `days` UTC days, newest last. */
export async function summarize(store, { days = 30, today = utcDay() } = {}) {
  const span = Math.min(Math.max(Math.trunc(Number(days)) || 30, 1), 90)
  const end = Date.parse(today + 'T00:00:00Z')
  const dayList = Array.from({ length: span }, (_, i) => utcDay(new Date(end - (span - 1 - i) * DAY_MS)))
  const listed = await Promise.all(dayList.map(day => store.list({ prefix: `v1/${day}/` })))
  const totals = {}
  const byDay = []
  dayList.forEach((day, i) => {
    const blobs = listed[i]?.blobs ?? []
    const counts = new Map()
    for (const { key } of blobs.slice(0, MAX_PER_DAY)) {
      const e = parseUsageKey(key)
      if (!e || e.day !== day) continue
      const k = [e.method, e.tool, e.outcome, e.client].join(' ')
      counts.set(k, (counts.get(k) ?? 0) + 1)
      totals[e.method] = (totals[e.method] ?? 0) + 1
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
  return { since: dayList[0], until: dayList.at(-1), totals, byDay }
}
