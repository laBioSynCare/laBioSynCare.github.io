import { expect, test } from 'vitest'

import { checkLiveRoutes, W3ID_BASE } from './w3id-live-check.mjs'
import { loadRules, resolveRoute } from './w3id-negotiation.mjs'
import { expectedContentType } from './w3id-staged-smoke.mjs'
import { LIVE_ECOSYSTEM_TARGET, STAGED_REQUEST_MATRIX } from './w3id-staged-routes.mjs'

const rules = loadRules()
const wait = async () => {}
const missing = new Set(STAGED_REQUEST_MATRIX.filter((request) => request.targetStatus === 404)
  .map((request) => resolveRoute(request.path, request.accept, rules).location.split('#')[0]))

// w3id.org and the site as they are when nothing is wrong; `change` breaks one answer.
function server(change = () => undefined) {
  return async (address, { headers = {} } = {}) => {
    const url = String(address)
    const changed = change(url, headers.accept)
    if (changed) return changed
    if (url === W3ID_BASE) return new Response(null, { status: 301, headers: { location: `${W3ID_BASE}/` } })
    if (url.startsWith(`${W3ID_BASE}/`)) {
      const { status, location } = resolveRoute(url.slice(W3ID_BASE.length + 1), headers.accept, rules)
      return new Response(null, { status, headers: location ? { location } : {} })
    }
    const type = url === LIVE_ECOSYSTEM_TARGET ? 'text/turtle' : expectedContentType(new URL(url).pathname)
    return new Response('', { status: missing.has(url) ? 404 : 200, headers: { 'content-type': type } })
  }
}

test('passes when w3id.org follows the copy and every target is served', async () => {
  const result = await checkLiveRoutes({ fetchImpl: server(), wait })
  expect(result.failures).toEqual([])
  expect(result.requests).toBeGreaterThan(200)
  expect(result.targets).toBeGreaterThan(40)
})

test('reports a redirect that upstream changed', async () => {
  const { failures } = await checkLiveRoutes({ wait, fetchImpl: server((url) =>
    url === `${W3ID_BASE}/kernel`
      ? new Response(null, { status: 303, headers: { location: 'https://w3c-cg.github.io/sstim/' } })
      : undefined) })
  expect(failures.length).toBeGreaterThan(0)
  expect(failures.filter((failure) => !failure.includes('/kernel'))).toEqual([])
})

test('reports a missing target and a wrong media type', async () => {
  const target = resolveRoute('kernel', 'text/turtle', rules).location
  for (const [answer, words] of [
    [() => new Response('', { status: 404 }), 'answers 404, expected 200'],
    [() => new Response('', { headers: { 'content-type': 'text/html' } }), 'served as text/html, expected text/turtle'],
  ]) {
    const { failures } = await checkLiveRoutes({
      wait, fetchImpl: server((url) => (url === target ? answer() : undefined)),
    })
    expect(failures).toEqual([expect.stringContaining(words)])
  }
})

test('one dropped connection is retried, a dead server is reported', async () => {
  let dropped = 0
  const once = await checkLiveRoutes({ wait, fetchImpl: server((url) => {
    if (url === `${W3ID_BASE}/void` && dropped++ === 0) throw new TypeError('fetch failed')
    return undefined
  }) })
  expect(once.failures).toEqual([])

  const { failures } = await checkLiveRoutes({ wait, fetchImpl: async () => { throw new TypeError('fetch failed') } })
  expect(failures.length).toBeGreaterThan(200)
  expect(failures.filter((failure) => !failure.includes('no usable answer after 3 attempts'))).toEqual([])
})
