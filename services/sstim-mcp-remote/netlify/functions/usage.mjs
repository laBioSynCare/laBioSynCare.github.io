// Public, read-only daily usage counts of the SSTIM MCP endpoint (ADR 0069).
// Aggregates only: what /mcp stores is described in src/usage.mjs.
import { getStore } from '@netlify/blobs'
import { ABOUT, STORE, summarize } from '../../src/usage.mjs'

export function createUsageHandler({ usageStore = () => getStore({ name: STORE }) } = {}) {
  return async function usage(request) {
    if (request.method !== 'GET') {
      return new Response('Use GET', { status: 405, headers: { Allow: 'GET' } })
    }
    const days = new URL(request.url).searchParams.get('days') ?? 30
    let summary
    try {
      summary = await summarize(usageStore(), { days })
    } catch {
      return Response.json({ error: 'Usage counts are unavailable right now.' }, { status: 503 })
    }
    return Response.json({ ...ABOUT, ...summary }, {
      headers: { 'cache-control': 'public, max-age=300', 'access-control-allow-origin': '*' },
    })
  }
}

export default createUsageHandler()

export const config = {
  path: '/usage',
  rateLimit: { windowSize: 60, windowLimit: 30, aggregateBy: ['ip', 'domain'] },
}
