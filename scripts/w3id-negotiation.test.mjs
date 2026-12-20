import { expect, test } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Parser } from 'n3'

import { RECORD_PATTERNS } from './check-w3id-route-targets.mjs'
import { checkRecordRoutes, recordInventory } from './check-w3id-record-routes.mjs'
import { buildRecordDocuments } from './gen-record-documents.mjs'
import { loadRules, resolveRoute } from './w3id-negotiation.mjs'
import { BROWSER_FALLBACK_ROUTES, FALLBACK_ACCEPTS } from './w3id-staged-routes.mjs'
import { recordFamilyOf } from '../src/rdf/recordFamilies.js'
import { releaseDirectories } from './publish-latest-ontology.mjs'
// The deep-link targets are graph-browser hashes, so the prefixes they use have
// to be the ones the browser resolves against — assert against the real table
// rather than restating it.
import { PREFIXES, toCurie } from '../src/rdf/namespaces.js'
import { buildGraphElements } from '../src/rdf/graph.js'
import { logicalApplicationPath } from '../src/config/applicationUrls.js'
import {
  INSTANCE_URLS,
  mergeStores,
  navigatorSources,
  parseIntoStore,
} from '../src/rdf/loader.js'

const rules = loadRules()
const ONTOLOGY = 'https://w3c-cg.github.io/sstim/ontology/'
// The application entrance, where a namespace catalog sends HTML.
const APPLICATION = 'https://w3c-cg.github.io/sstim/'
const BROWSER = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
const SSTIM = 'https://w3id.org/sstim#'

function go(path, accept) {
  const { status, location } = resolveRoute(path, accept, rules)
  return { status, doc: location?.replace(ONTOLOGY, '') ?? null }
}

function typedSubjects(sourceUrls, typeIri) {
  const records = []
  for (const sourceUrl of sourceUrls) {
    const sourcePath = join(
      repoRoot,
      'static',
      logicalApplicationPath(sourceUrl).replace(/^\//, ''),
    )
    const quads = new Parser().parse(readFileSync(sourcePath, 'utf8'))
    const subjects = new Set(quads
      .filter((quad) => quad.predicate.value === RDF_TYPE && quad.object.value === typeIri)
      .map((quad) => quad.subject.value))
    for (const iri of subjects) records.push({ iri, sourceUrl })
  }
  return records.sort((a, b) => a.iri.localeCompare(b.iri))
}

function sstimPath(iri) {
  const base = 'https://w3id.org/sstim/'
  expect(iri.startsWith(base), `${iri} is outside the SSTIM route base`).toBe(true)
  return iri.slice(base.length)
}

function graphEntityIri(target) {
  const curie = decodeURIComponent(new URL(target).hash.slice(1))
  const colon = curie.indexOf(':')
  if (colon < 1) throw new Error(`Graph entity target is not a CURIE: ${target}`)
  const prefix = curie.slice(0, colon)
  const base = PREFIXES[prefix]
  if (!base) throw new Error(`Graph entity target uses an unknown prefix: ${target}`)
  return base + curie.slice(colon + 1)
}

async function buildLocalCatalogGraph(sourceUrls) {
  const wanted = new Set(sourceUrls)
  const sources = navigatorSources({ includeLive: false })
    .filter(({ url }) => wanted.has(url))

  // This equality is intentional: loading whichever subset happens to remain
  // would let a dropped navigator source turn the projection assertion into a
  // partial check. The route contract and the Graph source boundary must move
  // together.
  expect(sources.map(({ url }) => url).sort()).toEqual([...wanted].sort())

  const stores = await Promise.all(sources.map((source) => {
    const sourcePath = join(
      repoRoot,
      'static',
      logicalApplicationPath(source.url).replace(/^\//, ''),
    )
    return parseIntoStore(
      readFileSync(sourcePath, 'utf8'),
      source.format ?? 'text/turtle',
      source.graph,
    )
  }))
  return buildGraphElements(mergeStores(...stores))
}

test('each namespace and module route serves the document it advertises', () => {
  expect(go('', 'text/turtle').doc).toBe('latest/sstim-namespace.ttl')
  expect(go('', 'application/ld+json').doc).toBe('latest/sstim-namespace.jsonld')
  expect(go('', 'application/rdf+xml').doc).toBe('latest/sstim-namespace.rdf')

  // The two endpoints whose namespace IRI is occupied by a multi-module
  // catalogue. Confusing these is the mistake the split makes easy.
  expect(go('kernel', 'text/turtle').doc).toBe('latest/sstim-core.ttl')
  expect(go('exposure', 'text/turtle').doc).toBe('latest/sstim-exposure-namespace.ttl')
  expect(go('module/exposure', 'text/turtle').doc).toBe('latest/sstim-exposure.ttl')

  expect(go('stimulus', 'text/turtle').doc).toBe('latest/sstim-stimulus.ttl')
  expect(go('profile/core', 'text/turtle').doc).toBe('latest/sstim-core-profile.ttl')
  expect(go('profile/full', 'application/rdf+xml').doc).toBe('latest/sstim-full-profile.rdf')
  expect(go('manifest', 'application/json').doc).toBe('latest/manifest.json')
  expect(go('manifest-schema/1', '*/*').doc).toBe('latest/manifest.schema.json')
})

test('Turtle is the default, including for an absent or wildcard Accept', () => {
  expect(go('', '').doc).toBe('latest/sstim-namespace.ttl')
  expect(go('', '*/*').doc).toBe('latest/sstim-namespace.ttl')
})

test('a client that lists Turtle among other types gets Turtle', () => {
  // mod_rewrite cannot rank by q, so an explicit Turtle request leads the
  // server order. Apache Jena asks like this; it used to be handed JSON-LD.
  const jena = 'text/turtle,application/n-triples;q=0.9,application/ld+json;q=0.8,application/rdf+xml;q=0.7'
  expect(go('', jena).doc).toBe('latest/sstim-namespace.ttl')
  expect(go('vocab', jena).doc).toBe('latest/sstim-vocab.ttl')
  expect(go('profile/full', jena).doc).toBe('latest/sstim-full-profile.ttl')
  expect(go('kernel', 'application/ld+json, text/turtle;q=0.1').doc).toBe('latest/sstim-core.ttl')
  // Ahead of the HTML override too, so vocab agrees with the other modules.
  expect(go('vocab', 'text/turtle, text/html').doc).toBe('latest/sstim-vocab.ttl')
  // */* is not an explicit request: browsers send it, and they still get HTML.
  expect(go('', BROWSER).doc).toBe('https://w3c-cg.github.io/sstim/namespace/')
  // Nor is a refused Turtle.
  expect(go('', 'text/turtle;q=0, application/ld+json').doc).toBe('latest/sstim-namespace.jsonld')
})

test('q=0 makes a type unacceptable without poisoning the others', () => {
  // With no supported range left, the route's final default is its browser
  // destination. This does not make a refused format eligible for an earlier
  // explicit negotiation branch.
  expect(go('', 'application/ld+json;q=0').doc).toBe(`${APPLICATION}namespace/`)
  expect(go('', 'application/n-triples').doc).toBe(`${APPLICATION}namespace/`)

  // q=0 on a different type must not suppress the one actually requested.
  expect(go('', 'application/ld+json, text/html;q=0').doc).toBe('latest/sstim-namespace.jsonld')
})

test('all nineteen negotiated families fall back to their own browser destination', () => {
  expect(new Set(BROWSER_FALLBACK_ROUTES.map(({ family }) => family)).size).toBe(19)
  for (const { family, path, target } of BROWSER_FALLBACK_ROUTES) {
    const expected = { status: 303, location: target }
    expect(resolveRoute(path, BROWSER, rules), `${family}: ${path} browser`).toEqual(expected)
    for (const accept of FALLBACK_ACCEPTS) {
      expect(resolveRoute(path, accept, rules), `${family}: ${path} ${accept}`).toEqual(expected)
    }
    // A refused HTML range must not hide an explicitly acceptable Turtle.
    expect(go(path, 'text/html;q=0, text/turtle'), path).toEqual(go(path, 'text/turtle'))
    expect(resolveRoute(path, 'text/turtle;q=0, text/html', rules), path).toEqual(expected)
    // Preserve the established RDF default for clients that do not ask for a
    // specific representation, independently of the new final default.
    expect(go(path, ''), path).toEqual(go(path, 'text/turtle'))
    expect(go(path, '*/*'), path).toEqual(go(path, 'text/turtle'))
  }
})

test('supported alternatives still win after another format is refused', () => {
  const paths = ['', 'kernel', 'exposure', 'module/exposure',
    ...BROWSER_FALLBACK_ROUTES.filter(({ family }) => ['profile', 'module'].includes(family))
      .map(({ path }) => path)]
  for (const path of paths) {
    expect(go(path, 'text/turtle;q=0, application/ld+json'), path)
      .toEqual(go(path, 'application/ld+json'))
    expect(go(path, 'text/turtle;q=0, application/ld+json;q=0, application/rdf+xml'), path)
      .toEqual(go(path, 'application/rdf+xml'))
  }
})

test('unsupported headers cannot open closed or synthetic identifier paths', () => {
  for (const path of [
    'nonexistent', 'profile/core/', 'exposure/',
    'framework/bsc/technique/not-a-technique',
    'implementation/bsclab/preset/heal-theta-breathing-seed/voice',
    'implementation/bsclab/session/synthetic-reference-001',
    'ref/ingendoh_2023', 'specialist/synthetic-someone', 'organization/synthetic-org',
    'ecosystem-record/role/synthetic-role', 'ecosystem-record/activity/synthetic-activity',
    'ecosystem-record/relationship/synthetic-relationship',
    '0.15/sstim-core.ttl', '0.15.0/subdir/sstim-core.ttl',
  ]) {
    for (const accept of [BROWSER, 'text/turtle', ...FALLBACK_ACCEPTS]) {
      expect(go(path, accept).status, `${path} ${accept}`).toBe(404)
    }
  }
})

test('namespace catalogs send HTML to namespace pages that preserve term fragments', () => {
  // A server never sees the fragment, so /sstim/exposure and
  // /sstim/exposure#StimulusChannelRole arrive identically and one destination
  // has to serve both. The generated index cannot serve the second: measured
  // 2026-08-23, WIDOCO anchors by full IRI while the browser carries the bare
  // local name, so nothing matched and the reader landed at the top of the page.
  // Both namespace catalogs therefore point at namespace pages that read the
  // fragment client-side and forward it to the knowledge browser (ADR 0055).
  // What matters to this test is that neither sends a term IRI to a
  // generated index that cannot anchor it.
  expect(go('', BROWSER).doc).toBe(`${APPLICATION}namespace/`)
  expect(go('exposure', BROWSER).doc).toBe(`${APPLICATION}namespace/exposure/`)
  expect(go('exposure', 'text/html').doc).toBe(`${APPLICATION}namespace/exposure/`)
  // Only HTML changes. Every RDF representation still serves the catalog.
  expect(go('exposure', 'text/turtle').doc).toBe('latest/sstim-exposure-namespace.ttl')
  expect(go('exposure', 'application/ld+json').doc).toBe('latest/sstim-exposure-namespace.jsonld')
  // A module id is not a namespace catalog: no fragment arrives, so the
  // reference index stays the right answer.
  expect(go('module/exposure', BROWSER).doc).toBe('docs/')
  expect(go('stimulus', BROWSER).doc).toBe('docs/')
})

test('a multi-module hash namespace resolves HTML to the application', () => {
  // sstim-v: is defined across vocab, alignments and technique-exposure, and
  // sstim-eco: across ecosystem, shapes and the private shapes module, so a
  // term fragment reaches these routes exactly as it reaches /sstim and
  // /sstim/exposure.
  expect(go('vocab', BROWSER).doc).toBe(APPLICATION)
  expect(go('ecosystem', BROWSER).doc).toBe(APPLICATION)
  // RDF representations are untouched.
  expect(go('vocab', 'text/turtle').doc).toBe('latest/sstim-vocab.ttl')
  expect(go('ecosystem', 'application/ld+json').doc).toBe('latest/sstim-ecosystem.jsonld')
})

test('shape namespaces stay on the reference index', () => {
  // Measured 2026-08-23: /graph/#AudioTrackShape selects nothing, because SHACL
  // shapes are not drawable nodes. Routing a shape IRI to the application would
  // land the reader on a graph with no selection, which is worse than a page
  // that at least documents the shape. Revisit if shapes become drawable.
  expect(go('shapes', BROWSER).doc).toBe('docs/')
  expect(go('core-shapes', BROWSER).doc).toBe('docs/')
})

test('a browser reaches human documentation, not RDF', () => {
  // The root is the one HTML target outside /ontology/. It used to be the
  // application entrance, a four-door product page that never told a visitor
  // they had followed a namespace IRI; ADR 0055 gave it a page that says what
  // this identifier is and which IRIs belong to it, and that hands any fragment
  // to the knowledge browser the way the entrance did.
  expect(go('', BROWSER).doc).toBe('https://w3c-cg.github.io/sstim/namespace/')
  expect(go('', 'text/html').doc).toBe('https://w3c-cg.github.io/sstim/namespace/')
  expect(go('kernel', BROWSER).doc).toBe('docs/')
  expect(go('profile/core', BROWSER).doc).toBe('docs/')
})

test('the bare ontology IRI serves a release, never the working tree', () => {
  // The defect ADR 0055 closed, pinned so it cannot come back: /sstim answered
  // RDF clients from the deployment's top-level build, which declared
  // owl:versionInfo "0.17.0-dev", mod:status "under development" and no
  // owl:versionIRI at all. An ontology IRI returning a graph nobody can pin or
  // cite is what LOV and Archivo would have harvested as SSTIM.
  //
  // `latest/` rather than a version-shaped path is deliberate: a versioned
  // target would cost a pull request against perma-id/w3id.org on every release,
  // which is exactly what ADR 0053 removed at the maintainer's request.
  for (const accept of ['text/turtle', 'application/ld+json', 'application/rdf+xml', '*/*', '']) {
    const doc = go('', accept).doc
    expect(doc.startsWith('latest/')).toBe(true)
    expect(doc).not.toMatch(/^sstim-namespace\./)
  }
})

test('the SKOS vocabulary keeps its own documentation page, one link away', () => {
  // This test used to require /sstim/vocab to resolve to pyLODE's page, on the
  // reasoning that sending a vocabulary reader to the OWL reference index is a
  // wrong answer rather than a worse one. That reasoning held for a reader
  // asking about the vocabulary and overlooked the reader following a term IRI,
  // who is the more common case and was being served worst of all: pyLODE
  // anchors by label (id="Alpha"), the browser carries the local name
  // (#alpha), and nothing matched.
  //
  // The page did not move. It keeps its address, it keeps its generator, and
  // every vocabulary term in the knowledge browser links to its entry there.
  // What changed is which of the two readers the ambiguous URL serves first.
  expect(go('vocab', 'text/html').doc).toBe(APPLICATION)
  expect(go('vocab', 'application/ld+json').doc).toBe('latest/sstim-vocab.jsonld')
  expect(go('shapes', 'text/html').doc).toBe('docs/')
})

test('an entity IRI deep-links to that entity, never to the entrance', () => {
  // This is the test whose absence cost the work twice. perma-id/w3id.org#6393
  // replaced these targets with per-entity graph deep links; #6480 rewrote the
  // file from an older base and reverted every one of them, unnoticed, because
  // nothing here described the intent. An entity IRI answering a browser with a
  // landing page is the classic linked-data failure: the reader learns that the
  // project exists and nothing about the thing they asked for.
  const APP = 'https://w3c-cg.github.io/sstim/'
  const graph = (path) => go(path, BROWSER).doc?.replace(APP + 'graph/', '')

  expect(graph('ecosystem/biosyncare')).toBe('#sstim-ecosystem:biosyncare')
  expect(graph('framework/bsc')).toBe('#bsc-fw:')
  // Implementation records are the exception: each opens its own profile
  // page, which mirrors the IRI's path (ADR 0075). Still that entity's page.
  for (const path of ['implementation/bsclab', 'implementation/biosyncare',
    'implementation/bsclab/component/patch-studio', 'implementation/ttm-music']) {
    expect(go(path, BROWSER).doc).toBe(`${APP}${path}/`)
  }

  // Originated techniques → their framework node.
  expect(graph('framework/bsc/technique/martigli-breathing-oscillation'))
    .toBe('#bsc-fw-tech:martigli-breathing-oscillation')
  expect(graph('framework/bsc/technique/symmetry-permutation-entrainment'))
    .toBe('#bsc-fw-tech:symmetry-permutation-entrainment')
  // Retired in ADR 0033 → the vendor-neutral concept that replaced each.
  expect(graph('framework/bsc/technique/binaural-beat-stimulation')).toBe('#techBinauralBeats')
  expect(graph('framework/bsc/technique/vibrotactile-rhythm-stimulation'))
    .toBe('#techVibrotactileEntrainment')

  // Both capture groups reach the hash: kind and local name.
  expect(graph('specialist/renato-fabbri')).toBe('#sstim-specialist:renato-fabbri')
  expect(graph('organization/ifsc-usp')).toBe('#sstim-organization:ifsc-usp')
  expect(graph('ecosystem-record/role/curator-2026'))
    .toBe('#sstim-ecosystem-record:role/curator-2026')

  // Every hash prefix above must be one the browser can actually resolve.
  for (const prefix of ['bsc-fw', 'bsc-fw-tech', 'bsclab', 'biosyncare',
    'sstim-specialist', 'sstim-organization', 'sstim-ecosystem-record',
    'sstim-ecosystem']) {
    expect(PREFIXES, `${prefix}: is not a registered prefix`).toHaveProperty(prefix)
  }

  // The programme instance path and the OWL module that shares its first
  // segment are different resources; `ecosystem` is matched exactly, so the
  // module rule must never swallow /ecosystem/{id}.
  expect(go('ecosystem', 'text/turtle').doc).toBe('latest/sstim-ecosystem.ttl')
  expect(go('ecosystem/biosyncare', 'text/turtle').doc)
    .toBe('instances/programmes/biosyncare-ecosystem.ttl')

  // RDF representations are untouched by the deep links.
  expect(go('framework/bsc', 'text/turtle').doc).toBe('instances/frameworks/bsc.ttl')
  expect(go('specialist/renato-fabbri', '*/*').doc)
    .toBe('https://biosyncare-lab.web.app/current.ttl')

  // The reserved fixture prefix stays outside the live routes, in both
  // representations — a synthetic record must not resolve at all.
  expect(go('specialist/synthetic-someone', BROWSER).status).toBe(404)
  expect(go('specialist/synthetic-someone', 'text/turtle').status).toBe(404)
})

test('a version IRI negotiates like the namespace, and refuses no client', () => {
  // GB-09. JSON-LD and RDF/XML get the release's version document in those
  // formats and a browser gets the release's page, all derived at deploy by
  // publish-release-serializations.py; anything else gets the Turtle it always
  // got. A permanent identifier that started answering 406 would break a client
  // that worked yesterday, so the last rule is unconditional.
  for (const [version, stem] of [['0.18.0', 'sstim-namespace'], ['0.12.0', 'sstim-core'], ['0.1.0', 'sstim-core']]) {
    for (const path of [version, `${version}/`]) {
      expect(go(path, 'application/ld+json').doc, path).toBe(`${version}/${stem}.jsonld`)
      expect(go(path, 'application/rdf+xml').doc, path).toBe(`${version}/${stem}.rdf`)
      expect(go(path, BROWSER).doc, path).toBe(`${version}/`)
      for (const accept of ['text/turtle', '*/*', '', 'application/n-triples', 'application/ld+json;q=0']) {
        expect(go(path, accept), `${path} ${accept}`).toEqual({ status: 302, doc: `${version}/${stem}.ttl` })
      }
    }
  }
  // A frozen file named by path is still that file, whatever the client asks for.
  expect(go('0.18.0/sstim-vocab.ttl', 'application/ld+json').doc).toBe('0.18.0/sstim-vocab.ttl')
})

test('the JSON-LD context resolves to the live context, whatever the client asks for', () => {
  // Decided 2026-10-06: the one unversioned route that serves the live line
  // rather than a release (ADR 0060's exception). A JSON document, so no
  // negotiation and no refusal.
  for (const accept of ['application/ld+json', 'application/json', '*/*', '', BROWSER]) {
    expect(go('context.jsonld', accept), accept).toEqual({ status: 303, doc: 'context.jsonld' })
  }
  expect(go('context.json', 'application/ld+json').status).toBe(404)
})

test('every version IRI resolves to the document its release publishes in every format', () => {
  // publish-release-serializations.py derives JSON-LD and RDF/XML for exactly
  // one file per frozen release: the namespace catalogue when the release has a
  // manifest, the Kernel file before 0.13.0. The routes choose the same file
  // independently, so the two rules are held together here; if they drifted, a
  // version IRI would negotiate to a file the deploy never made.
  const releases = releaseDirectories(join(repoRoot, 'static', 'ontology'))
  expect(releases.length).toBeGreaterThanOrEqual(17)
  for (const version of releases) {
    const modular = existsSync(join(repoRoot, 'static', 'ontology', version, 'manifest.json'))
    expect(go(version, 'text/turtle').doc, version)
      .toBe(`${version}/${modular ? 'sstim-namespace.ttl' : 'sstim-core.ttl'}`)
  }
})

test('the BSC framework vocabulary routes outside SSTIM, and a browser keeps its namespace', () => {
  // ADR 0061 moved BSC's catalog model out of SSTIM. Its vocabulary repeats the
  // local names of the SSTIM terms it replaced, and the knowledge browser
  // resolves a bare name into SSTIM first, so a browser sent to .../vocab#Voice
  // with a bare fragment would land on the deprecated sstim:Voice. The route
  // names the namespace instead, and the graph qualifies the fragment the
  // browser re-attaches (qualifyArrivalHash in src/ui/graph/deepLink.js).
  expect(go('framework/bsc/vocab', BROWSER).doc).toBe(APPLICATION + 'graph/?ns=bsc-v')
  expect(PREFIXES).toHaveProperty('bsc-v')
  for (const accept of ['text/turtle', 'application/x-turtle', '*/*', '']) {
    expect(go('framework/bsc/vocab', accept).doc).toBe('frameworks/bsc/bsc-vocab.ttl')
    expect(go('framework/bsc/shapes', accept).doc).toBe('frameworks/bsc/bsc-shapes.ttl')
  }
  // Shapes are not drawable nodes, so a browser gets the Turtle as well.
  expect(go('framework/bsc/shapes', BROWSER).doc).toBe('frameworks/bsc/bsc-shapes.ttl')
  // No release carries either file, so an unserved representation takes the
  // same final destination as a browser rather than an RDF export.
  expect(go('framework/bsc/vocab', 'application/ld+json').doc).toBe(APPLICATION + 'graph/?ns=bsc-v')
  expect(go('framework/bsc/shapes', 'application/rdf+xml').doc).toBe('frameworks/bsc/bsc-shapes.ttl')
  // The framework record keeps its own route; the vocabulary is not a part of it.
  expect(go('framework/bsc', 'text/turtle').doc).toBe('instances/frameworks/bsc.ttl')
})

test('every BSC replacement of a deprecated SSTIM term dereferences to its declaration', () => {
  // ADR 0061's ordering: 0.19.0 is not cut until every dct:isReplacedBy target
  // dereferences. This holds the BSC half to it, from the modules themselves.
  const manifest = JSON.parse(readFileSync(join(repoRoot, 'static/ontology/manifest.json'), 'utf8'))
  const IS_REPLACED_BY = 'http://purl.org/dc/terms/isReplacedBy'
  const targets = new Set()
  for (const module of manifest.modules) {
    const quads = new Parser().parse(readFileSync(join(repoRoot, module.source.path), 'utf8'))
    for (const quad of quads) {
      if (quad.predicate.value === IS_REPLACED_BY && quad.object.value.startsWith(PREFIXES['bsc-v'])) {
        targets.add(quad.object.value)
      }
    }
  }
  expect(targets.size).toBeGreaterThanOrEqual(30)
  const declared = new Map()
  for (const target of targets) {
    const { status, doc } = go(sstimPath(target.split('#')[0]), 'text/turtle')
    expect(status, target).toBe(303)
    if (!declared.has(doc)) {
      const quads = new Parser().parse(readFileSync(join(repoRoot, 'static/ontology', doc), 'utf8'))
      declared.set(doc, new Set(quads.map((quad) => quad.subject.value)))
    }
    expect(declared.get(doc).has(target), `${target} is not declared in ${doc}`).toBe(true)
  }
})

test('every committed record resolves by its family pattern (ADR 0065)', () => {
  // The record proof executes these rules against every committed record and
  // every name that is not one; this keeps its verdict in the suite.
  const { problems, records } = checkRecordRoutes({ rules })
  expect(problems).toEqual([])
  expect(records).toBeGreaterThan(150)

  // The records routed before ADR 0065 keep their behaviour: a browser
  // reaches the record's node, an RDF client the Turtle that describes it.
  const presets = typedSubjects(INSTANCE_URLS.presets, SSTIM + 'Preset')
  const references = typedSubjects(INSTANCE_URLS.references, SSTIM + 'PublicSafeReference')
  // Five: one reference preset per catalog group (Heal, Support, Perform,
  // Indulge, Transcend). Eleven public-safe references, the four
  // neural-oscillation ones ADR 0049 added among them.
  expect(presets).toHaveLength(5)
  expect(references).toHaveLength(11)
  for (const { iri, sourceUrl } of presets) {
    const path = sstimPath(iri)
    expect(go(path, BROWSER).doc, `${iri} does not deep-link to its graph node`)
      .toBe(`https://w3c-cg.github.io/sstim/graph/#${toCurie(iri)}`)
    expect(go(path, 'text/turtle').doc, `${iri} does not return its owning Turtle`)
      .toBe(logicalApplicationPath(sourceUrl).replace(/^\/ontology\//, ''))
    expect(go(path, '').doc).toBe(logicalApplicationPath(sourceUrl).replace(/^\/ontology\//, ''))
    expect(go(path, 'application/ld+json').doc)
      .toBe(logicalApplicationPath(sourceUrl).replace(/^\/ontology\//, '').replace(/\.ttl$/, '.jsonld'))
  }
  for (const { iri } of references) {
    const path = sstimPath(iri)
    expect(go(path, BROWSER).doc).toBe(`https://w3c-cg.github.io/sstim/graph/#${toCurie(iri)}`)
    // A document of its own, no longer the file every reference shares, so a
    // key that is not there can never reach that file.
    expect(go(path, 'text/turtle').doc).toBe(`records/${path}.ttl`)
  }

  // A name that is no record is now redirected, because a pattern matches it,
  // to a document nothing publishes: it still ends at 404, from Pages. A path
  // outside every family's grammar is still refused here.
  const generated = new Set(buildRecordDocuments().map(({ path }) => path))
  for (const path of ['implementation/bsclab/preset/not-a-public-preset', 'ref/NOT_A_COMMITTED_REFERENCE']) {
    const { status, doc } = go(path, 'text/turtle')
    expect(status).toBe(303)
    expect(generated.has(doc) || existsSync(join(repoRoot, 'static/ontology', doc)), `${doc} is published`)
      .toBe(false)
  }
  for (const path of [
    'implementation/bsclab/preset/heal-theta-breathing-seed/voice',
    'ref/ingendoh_2023',
  ]) {
    expect(go(path, BROWSER).status, `${path} acquired a broad HTML route`).toBe(404)
    expect(go(path, 'text/turtle').status, `${path} acquired a broad RDF route`).toBe(404)
  }

  const entityHashRules = rules.filter(({ pattern, target }) =>
    RECORD_PATTERNS.has(pattern.replace(/^\^/, '').replace(/\$$/, '')) && target.includes('/graph/#'))
  // One explicit HTML rule and one unconditional fallback per record family.
  expect(entityHashRules).toHaveLength(6)
  for (const rule of entityHashRules) {
    expect(rule.flags, `${rule.pattern} must preserve its literal # fragment`).toContain('NE')
  }
})

test('records and the catalog negotiate JSON-LD, after an explicit Turtle request', () => {
  // The JSON-LD is the copy `make export-records` writes beside each Turtle
  // document at deploy. mod_rewrite cannot rank by q, so an explicit Turtle
  // request leads the JSON-LD rule, as on the ontology routes since
  // 2026-10-07, and the browser rule stays first on these routes, as it was.
  const jena = 'text/turtle,application/n-triples;q=0.9,application/ld+json;q=0.8,application/rdf+xml;q=0.7'
  const rdflibJsonLd = 'application/ld+json, application/json;q=0.9, */*;q=0.1'
  const cases = [
    ['ecosystem/biosyncare', 'instances/programmes/biosyncare-ecosystem'],
    ['framework/bsc', 'instances/frameworks/bsc'],
    ['implementation/bsclab', 'instances/implementations/implementations'],
    ['implementation/biosyncare', 'instances/implementations/implementations'],
    ['implementation/bsclab/component/patch-studio', 'instances/implementations/implementations'],
    ['implementation/ttm-music', 'instances/implementations/implementations'],
    ['implementation/bsclab/preset/heal-theta-breathing-seed', 'instances/presets/heal-theta-breathing-seed'],
    ['implementation/bsclab/protocol/chan-2022-40hz-audiovisual-daily-home-use',
      'instances/protocols/chan-2022-40hz-audiovisual-daily-home-use'],
    ['implementation/bsclab/experiment/color-field-blink', 'instances/experiments/color-field-blink'],
    ['implementation/bsclab/evidence/alpha-attention-memory/revision/1/scope',
      'records/implementation/bsclab/evidence/alpha-attention-memory/revision/1/scope'],
    ['ref/IACCARINO_2016', 'records/ref/IACCARINO_2016'],
  ]
  for (const [path, document] of cases) {
    const browser = go(path, BROWSER).doc
    // Implementation records open their profile page (ADR 0075).
    expect(browser, path).toMatch(/^implementation\/[^/]+(?:\/component\/[^/]+)?$/.test(path)
      ? /\/sstim\/implementation\/.+\/$/ : /\/graph\/#/)
    for (const accept of ['application/ld+json', rdflibJsonLd, 'text/turtle;q=0, application/ld+json']) {
      expect(go(path, accept), `${path} ${accept}`).toEqual({ status: 303, doc: `${document}.jsonld` })
    }
    for (const accept of ['text/turtle', 'text/turtle, application/ld+json', jena,
      'application/ld+json, text/turtle;q=0.1', '', '*/*']) {
      expect(go(path, accept), `${path} ${accept}`).toEqual({ status: 303, doc: `${document}.ttl` })
    }
    expect(go(path, 'text/html, application/ld+json').doc, path).toBe(browser)
    expect(go(path, 'application/ld+json;q=0').doc, path).toBe(browser)
  }
})

test('every committed record is a Graph node of its family\'s kind', async () => {
  // Build the graph the browser builds, from the navigator's own sources, and
  // look for every record the routes resolve: one the routes reach but the
  // graph lacks would land a reader on a "not found" banner.
  const records = recordInventory()
  const elements = await buildLocalCatalogGraph([
    ...INSTANCE_URLS.presets,
    ...INSTANCE_URLS.protocols,
    ...INSTANCE_URLS.experiments,
    ...INSTANCE_URLS.evidence,
    ...INSTANCE_URLS.references,
  ])
  const nodes = new Map(
    elements
      .filter(({ data }) => !data.source && data.iri)
      .map(({ data }) => [data.iri, data]),
  )

  const missing = records.map(({ identifier }) => identifier).filter((iri) => !nodes.has(iri))
  expect(missing, `routed records without nodes: ${missing.join(', ')}`).toEqual([])
  for (const { identifier } of records) {
    expect(nodes.get(identifier).kind, identifier).toBe(recordFamilyOf(identifier).graphKind)
    expect(graphEntityIri(go(sstimPath(identifier), BROWSER).doc)).toBe(identifier)
  }
}, 30_000)

test('snapshot routes are patterns, bounded to version-shaped paths (ADR 0053)', () => {
  // What must not change: a real snapshot resolves to its own files, and a
  // pre-modular version IRI still answers with the Kernel file that was the
  // whole ontology when it was frozen.
  expect(go('0.12.0', 'text/turtle').doc).toBe('0.12.0/sstim-core.ttl')
  expect(go('0.12.0/sstim-core.ttl', '*/*').doc).toBe('0.12.0/sstim-core.ttl')
  expect(go('0.15.0', 'text/turtle').doc).toBe('0.15.0/sstim-namespace.ttl')

  // What ADR 0053 knowingly gave up: these used to 404 here. They now redirect
  // to a Pages URL that 404s, which is the price of not sending the w3id
  // maintainer a pull request for every release.
  expect(go('0.99.0', 'text/turtle').status).toBe(302)
  expect(go('0.12.0/sstim-nonexistent.ttl', '*/*').status).toBe(302)

  // What stays bounded, and is the reason this test still exists: the wildcard
  // matches version-shaped paths only. Anything else must still 404 here.
  expect(go('nonexistent', 'text/turtle').status).toBe(404)
  expect(go('0.15/sstim-core.ttl', '*/*').status).toBe(404)
  expect(go('v0.15.0/sstim-core.ttl', '*/*').status).toBe(404)
  expect(go('0.15.0.0/sstim-core.ttl', '*/*').status).toBe(404)
  expect(go('0.15.0/subdir/sstim-core.ttl', '*/*').status).toBe(404)
  expect(go('0.15.0/SSTIM-Core.ttl', '*/*').status).toBe(404)
  expect(go('0.15.0/sstim-core.json', '*/*').status).toBe(404)
})

test('no rule is shadowed by an earlier one', () => {
  // Every rule must be reachable: if an earlier unconditional rule already
  // matches its pattern, the later rule is dead configuration.
  const unconditional = []
  for (const rule of rules) {
    const shadow = unconditional.find((earlier) => new RegExp(earlier).test(
      // A pattern is only comparable if it is a literal path; skip capture groups.
      rule.pattern.replace(/[$^]/g, ''),
    ))
    expect(shadow, `${rule.pattern} is unreachable behind ${shadow}`).toBeUndefined()
    if (rule.conds.length === 0 && rule.target !== '-') unconditional.push(rule.pattern)
  }
})
