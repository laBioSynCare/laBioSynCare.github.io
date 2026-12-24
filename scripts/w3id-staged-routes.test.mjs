import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

import { routeTargets } from './check-w3id-route-targets.mjs'
import { snapshotInventory } from './sstim-w3id-snapshot-routes.mjs'
import { loadRules, resolveRoute } from './w3id-negotiation.mjs'
import { smokeStagedTargets } from './w3id-staged-smoke.mjs'
import {
  BROWSER_ACCEPT,
  BROWSER_FALLBACK_ROUTES,
  EXPECTED_RULE_COUNTS,
  FALLBACK_ACCEPTS,
  LIVE_ECOSYSTEM_TARGET,
  PRODUCTION_TARGETS,
  STAGED_APPLICATION_BASE,
  STAGED_REQUEST_MATRIX,
  STAGED_TARGETS,
  classifyTarget,
  normalizeApplicationBase,
  retargetRules,
  retargetTarget,
  ruleCounts,
  validateStagedRules,
} from './w3id-staged-routes.mjs'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const htaccess = readFileSync(
  join(repoRoot, 'docs', 'ecosystem', 'w3id', 'sstim', '.htaccess'),
  'utf8',
)
const productionRules = loadRules()

test('the staged profile is an in-memory overlay over the production rules', () => {
  const { stagedRules, counts, candidate } = validateStagedRules({ productionRules })

  expect(counts).toEqual(EXPECTED_RULE_COUNTS)
  expect(candidate).toEqual(STAGED_TARGETS)
  expect(stagedRules).toHaveLength(productionRules.length)
  // The proposed location must never be copied into the production registry
  // source merely to make a staging test possible. Since the cutover the
  // rollback base does appear, but only as the deliberate pin for the four
  // frozen manifests that state root-absolute paths — so assert the count, not
  // its absence, or the guard would have to be deleted to accommodate them.
  const rollbackOccurrences = htaccess.split(STAGED_APPLICATION_BASE).length - 1
  expect(rollbackOccurrences).toBe(1)
  expect(htaccess).toContain(`${STAGED_APPLICATION_BASE}ontology/$1/manifest.json`)

  for (let index = 0; index < productionRules.length; index += 1) {
    const production = productionRules[index]
    const staged = stagedRules[index]
    expect(staged.pattern).toBe(production.pattern)
    expect(staged.conds).toEqual(production.conds)
    expect(staged.conds).not.toBe(production.conds)
    expect(staged.flags).toBe(production.flags)
    expect(staged.target).toBe(retargetTarget(production.target))
  }
})

test('every production target belongs to an explicit reviewed category', () => {
  // Deliberately a second copy of EXPECTED_RULE_COUNTS rather than an import:
  // adding a W3ID rule is a public-contract change, and having to update the
  // number in two places is the point. +2 application routes on 2026-08-27 for
  // the preset and session JSON Schema `$id` values. +6 on 2026-10-06 for the
  // BSC framework vocabulary and shapes (ADR 0061): two HTML, two Turtle, two 406.
  // +6 the same day for negotiating version IRIs (GB-09), all ontology targets,
  // and +1 for the live JSON-LD context. +8 on 2026-10-07: an explicit Turtle
  // rule leads each of the six manifest-owned groups and both version patterns.
  // +3 on 2026-10-14: the exact preset and reference block became three record
  // families by pattern (ADR 0065), one more graph, Turtle and 406 rule each.
  // On 2026-11-13 the nineteen 406 rules became twenty-seven browser-default
  // redirects, preserving the different destinations in combined path groups.
  // +12 on 2026-12-02: the three record families and the three catalog groups
  // each gained an explicit Turtle and a JSON-LD rule, all ontology targets.
  // 2026-12-17: six graph rules became application rules, the three
  // implementation records' browser targets moving to their profile pages.
  // +2 on 2026-12-19 for the music library's implementation record: its
  // browser rule and its fallback, both to its profile page.
  expect(ruleCounts(productionRules)).toEqual({
    total: 124,
    ontology: 73,
    graph: 30,
    application: 18,
    external: 2,
    pinnedOntology: 1,
    statusOnly: 0,
  })
  expect(productionRules.filter(({ target }) => classifyTarget(target) === 'external'))
    .toHaveLength(2)
  expect(productionRules.filter(({ target }) => target === LIVE_ECOSYSTEM_TARGET))
    .toHaveLength(2)
  expect(() => classifyTarget('https://unreviewed.example.test/resource'))
    .toThrow(/unclassified W3ID redirect target/)
})

test('publication, graph and project targets keep their exact suffix', () => {
  expect(retargetTarget('https://w3c-cg.github.io/sstim/'))
    .toBe('https://labiosyncare.github.io/')
  expect(retargetTarget('https://w3c-cg.github.io/sstim/namespace/exposure/'))
    .toBe('https://labiosyncare.github.io/namespace/exposure/')
  expect(retargetTarget('https://w3c-cg.github.io/sstim/ontology/sstim-$1-profile.rdf'))
    .toBe('https://labiosyncare.github.io/ontology/sstim-$1-profile.rdf')
  expect(retargetTarget('https://w3c-cg.github.io/sstim/graph/#sstim-$1:$2'))
    .toBe('https://labiosyncare.github.io/graph/#sstim-$1:$2')
  expect(retargetTarget(LIVE_ECOSYSTEM_TARGET)).toBe(LIVE_ECOSYSTEM_TARGET)
  expect(retargetTarget('-')).toBe('-')
})

test('the candidate base is normalized once and unsafe URL state is rejected', () => {
  expect(normalizeApplicationBase('https://labiosyncare.github.io'))
    .toBe(STAGED_APPLICATION_BASE)
  expect(retargetTarget(
    'https://w3c-cg.github.io/sstim/ontology/sstim-core.ttl',
    'http://127.0.0.1:4173/sstim',
  )).toBe('http://127.0.0.1:4173/sstim/ontology/sstim-core.ttl')
  expect(() => normalizeApplicationBase('/sstim/')).toThrow(/absolute URL/)
  expect(() => normalizeApplicationBase('file:///tmp/sstim/')).toThrow(/HTTP\(S\)/)
  expect(() => normalizeApplicationBase('https://example.test/sstim/?preview=1'))
    .toThrow(/query or fragment/)
  expect(() => validateStagedRules({ productionRules, candidateBase: PRODUCTION_TARGETS.application }))
    .toThrow(/must differ/)
})

test('all expanded ontology targets preserve their publication-relative path', () => {
  const production = [...new Set(routeTargets(htaccess)
    .filter((target) => target.startsWith(PRODUCTION_TARGETS.ontology)))]
  const staged = production.map((target) => retargetTarget(target))

  // 93 since 2026-08-23: /ontology/docs/vocab/ was this set's only sole-owner
  // target, and vocab's HTML moved to the application. 96 since 2026-09-10,
  // when the preset catalog grew to one reference record per group and each
  // new id added its own Turtle target to the audited route block. 98 since
  // 2026-10-06: the BSC framework vocabulary and shapes files (ADR 0061). 131
  // the same day: each of the 11 pre-modular releases gained its page and its
  // version document in JSON-LD and RDF/XML (GB-09); the wildcard's targets are
  // not expanded here. 132 with the live JSON-LD context. 126 since 2026-10-14:
  // the five preset files and references.ttl left the set, because the record
  // patterns that replaced their exact rules route records added later and are
  // proved by executing them instead (ADR 0065). 129 since 2026-12-02: the
  // JSON-LD copies of the programme, framework and implementations files. The
  // record families' JSON-LD is reached by their patterns, so it is not here.
  expect(production).toHaveLength(129)
  expect(staged.map((target) => target.slice(STAGED_TARGETS.ontology.length)))
    .toEqual(production.map((target) => target.slice(PRODUCTION_TARGETS.ontology.length)))
  expect(staged.every((target) => target.startsWith(STAGED_TARGETS.ontology))).toBe(true)
})

test('the full staged request matrix is resolution-equivalent to production', () => {
  const stagedRules = retargetRules(productionRules)

  for (const request of STAGED_REQUEST_MATRIX) {
    const production = resolveRoute(request.path, request.accept, productionRules)
    const staged = resolveRoute(request.path, request.accept, stagedRules)
    expect(production.status, request.label).toBe(request.status)
    expect(staged.status, request.label).toBe(production.status)
    expect(staged.location, request.label).toBe(
      production.location ? retargetTarget(production.location) : null,
    )
  }

  expect(resolveRoute('specialist/renato-fabbri', 'text/html', stagedRules).location)
    .toBe('https://labiosyncare.github.io/graph/#sstim-specialist:renato-fabbri')
  expect(resolveRoute('exposure', BROWSER_ACCEPT, stagedRules).location)
    .toBe('https://labiosyncare.github.io/namespace/exposure/')
  expect(resolveRoute('ecosystem-record/role/curator-2026', 'text/html', stagedRules).location)
    .toBe('https://labiosyncare.github.io/graph/#sstim-ecosystem-record:role/curator-2026')
})

test('all browser fallbacks preserve their path and fragment at the candidate mount', () => {
  const stagedRules = retargetRules(productionRules, 'http://127.0.0.1:4173/sstim/')
  for (const { path, target } of BROWSER_FALLBACK_ROUTES) {
    for (const accept of FALLBACK_ACCEPTS) {
      expect(resolveRoute(path, accept, stagedRules), `${path} ${accept}`).toEqual({
        status: 303,
        location: retargetTarget(target, 'http://127.0.0.1:4173/sstim/'),
      })
    }
  }
})

test('every frozen release path is retargeted without changing snapshot semantics', () => {
  const inventory = snapshotInventory()
  const stagedRules = retargetRules(productionRules)
  let checked = 0

  for (const snapshot of inventory) {
    const root = snapshot.manifest ? 'sstim-namespace.ttl' : 'sstim-core.ttl'
    const paths = snapshot.turtle.map((file) => `${snapshot.version}/${file}`)
    if (snapshot.manifest) paths.push(`${snapshot.version}/manifest`)
    if (snapshot.schema) paths.push(`${snapshot.version}/manifest.schema.json`)
    paths.push(snapshot.version, `${snapshot.version}/`)

    for (const path of paths) {
      const production = resolveRoute(path, '*/*', productionRules)
      const staged = resolveRoute(path, '*/*', stagedRules)
      expect(production.status, path).toBe(302)
      expect(staged.status, path).toBe(302)
      expect(staged.location, path).toBe(retargetTarget(production.location))
      checked += 1
    }

    expect(resolveRoute(snapshot.version, '*/*', stagedRules).location)
      .toBe(`${STAGED_TARGETS.ontology}${snapshot.version}/${root}`)
  }

  // These two numbers grow with every release, by one snapshot and by that
  // snapshot's own route count. They are asserted rather than derived on purpose:
  // a silent drop in coverage is the failure this test exists to catch, and a
  // computed expectation could not tell a missing snapshot from a smaller one.
  // Update them when cutting a release; 0.17.0 took them from 15/204 to 16/232,
  // 0.18.0, another 27-file snapshot, to 17/260, 0.19.0, a third, to 18/288,
  // 0.20.0, a fourth, to 19/316, 0.21.0, a fifth, to 20/344, and 0.22.0, a
  // sixth, to 21/372.
  expect(inventory).toHaveLength(21)
  expect(checked).toBe(372)
})

test('the live smoke checks candidate targets while skipping the external projection', async () => {
  const requests = [
    { label: 'project HTML', path: '', accept: 'text/html', status: 303 },
    {
      label: 'Graph fragment',
      path: 'framework/bsc',
      accept: 'text/html',
      status: 303,
    },
    {
      label: 'unknown snapshot delegates its 404',
      path: '0.99.0/sstim-nonexistent.ttl',
      accept: '*/*',
      status: 302,
      targetStatus: 404,
    },
    {
      label: 'live projection remains external',
      path: 'specialist/renato-fabbri',
      accept: 'text/turtle',
      status: 303,
    },
  ]
  const fetched = []
  const fetchImpl = async (input) => {
    const url = new URL(input)
    fetched.push(url)
    if (url.pathname.endsWith('/ontology/0.99.0/sstim-nonexistent.ttl')) {
      return {
        status: 404,
        url: url.href,
        headers: new Headers({ 'content-type': 'text/html' }),
        text: async () => 'not found',
      }
    }
    return {
      status: 200,
      url: url.href,
      headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
      text: async () => '<!doctype html><html><title>SSTIM</title></html>',
    }
  }

  const result = await smokeStagedTargets(STAGED_APPLICATION_BASE, { fetchImpl, requests })

  expect(result.failures).toEqual([])
  expect(result.checked).toBe(3)
  expect(result.externalSkipped).toBe(1)
  expect(result.fragments).toBe(1)
  // The candidate is now the origin-root rollback deployment, so the assertion
  // is on the host rather than on a mount prefix the rollback does not have.
  expect(fetched.every((url) => `${url.origin}/` === STAGED_APPLICATION_BASE)).toBe(true)
  expect(fetched.every((url) => url.searchParams.has('w3id-stage-check'))).toBe(true)
})
