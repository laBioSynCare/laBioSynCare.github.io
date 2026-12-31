#!/usr/bin/env node
// Ask w3id.org itself where every SSTIM route family goes.
//
// `make w3id-routes` executes the rules in this repository's copy, so it cannot
// see an upstream edit. One once dropped the entity links and no check noticed.
// This sends each request of the shared matrix to w3id.org, compares the status
// and `Location` with what `w3id-negotiation.mjs` predicts from the copy, then
// opens each distinct target and compares its status and media type.
//
// It needs the network, so it runs weekly and by hand, never in the push gate:
//   make w3id-live
//   node scripts/w3id-live-check.mjs [--rules path/to/.htaccess]

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadRules, resolveRoute } from './w3id-negotiation.mjs'
import { expectedContentType } from './w3id-staged-smoke.mjs'
import { LIVE_ECOSYSTEM_TARGET, STAGED_REQUEST_MATRIX } from './w3id-staged-routes.mjs'

export const W3ID_BASE = 'https://w3id.org/sstim'
// w3id.org is a shared community service: a few requests at a time.
const CONCURRENCY = 4
const ATTEMPTS = 3
const TIMEOUT_MS = 20_000

const pause = (ms) => new Promise((done) => setTimeout(done, ms))

/** One request, repeated only when the network or the server failed to answer. */
async function ask(fetchImpl, url, options, wait) {
  let failure
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) })
      await response.body?.cancel()
      if (response.status < 500 && response.status !== 429) return response
      failure = new Error(`HTTP ${response.status}`)
    } catch (error) {
      failure = error
    }
    if (attempt < ATTEMPTS) await wait(2_000 * attempt)
  }
  throw new Error(`no usable answer after ${ATTEMPTS} attempts (${failure.cause?.code ?? failure.message})`)
}

async function inPool(items, work) {
  const queue = [...items]
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await work(queue.shift())
  }))
}

export async function checkLiveRoutes({
  rules = loadRules(), requests = STAGED_REQUEST_MATRIX, fetchImpl = fetch, wait = pause,
} = {}) {
  const unique = new Map(requests.map((request) => [`${request.path}\n${request.accept}`, request]))
  const failures = []
  const targets = new Map()

  // The server adds the final slash to the bare address before any rule runs.
  try {
    const bare = await ask(fetchImpl, W3ID_BASE, { redirect: 'manual' }, wait)
    if (bare.status !== 301 || bare.headers.get('location') !== `${W3ID_BASE}/`) {
      failures.push(`bare address ${W3ID_BASE}: answers ${bare.status} ${bare.headers.get('location') ?? ''}`.trimEnd() +
        `, expected 301 ${W3ID_BASE}/`)
    }
  } catch (error) {
    failures.push(`bare address ${W3ID_BASE}: ${error.message}`)
  }

  await inPool(unique.values(), async (request) => {
    const expected = resolveRoute(request.path, request.accept, rules)
    const url = `${W3ID_BASE}/${request.path}`
    const name = `${request.label} (${url}, Accept: ${request.accept || 'empty'})`
    try {
      const response = await ask(fetchImpl, url, { headers: { accept: request.accept }, redirect: 'manual' }, wait)
      const location = response.headers.get('location')
      if (response.status !== expected.status || location !== expected.location) {
        failures.push(`${name}: w3id.org answers ${response.status} ${location ?? ''}`.trimEnd() +
          `, the copy says ${expected.status} ${expected.location ?? ''}`.trimEnd())
      }
    } catch (error) {
      failures.push(`${name}: ${error.message}`)
    }
    if (expected.location) {
      const target = expected.location.split('#')[0] // a fragment is never sent
      targets.set(target, { label: request.label, status: request.targetStatus ?? 200 })
    }
  })

  await inPool(targets, async ([target, { label, status }]) => {
    try {
      const response = await ask(fetchImpl, target, { redirect: 'follow' }, wait)
      if (response.status !== status) {
        failures.push(`${label}: target ${target} answers ${response.status}, expected ${status}`)
        return
      }
      if (status !== 200) return
      const type = target === LIVE_ECOSYSTEM_TARGET ? 'text/turtle' : expectedContentType(new URL(target).pathname)
      const actual = response.headers.get('content-type') ?? ''
      if (!actual.toLowerCase().startsWith(type)) {
        failures.push(`${label}: target ${target} is served as ${actual || 'no media type'}, expected ${type}`)
      }
    } catch (error) {
      failures.push(`${label}: target ${target}: ${error.message}`)
    }
  })

  return { requests: unique.size, targets: targets.size, failures: failures.sort() }
}

async function main() {
  const [flag, path, ...rest] = process.argv.slice(2)
  if ((flag && flag !== '--rules') || (flag && !path) || rest.length) {
    throw new Error('usage: node scripts/w3id-live-check.mjs [--rules path/to/.htaccess]')
  }
  const result = await checkLiveRoutes(path ? { rules: loadRules(resolve(path)) } : {})
  if (result.failures.length) {
    console.error(`w3id-live: FAIL (${result.failures.length} of ${result.requests} requests and ${result.targets} targets)`)
    for (const failure of result.failures) console.error(`  - ${failure}`)
    process.exit(1)
  }
  console.log(`w3id-live: w3id.org answers all ${result.requests} requests as this repository's copy says, ` +
    `and all ${result.targets} targets are served`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  main().catch((error) => {
    console.error(`w3id-live: FAIL: ${error.message}`)
    process.exit(1)
  })
}
