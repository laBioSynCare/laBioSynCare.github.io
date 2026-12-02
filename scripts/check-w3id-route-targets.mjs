#!/usr/bin/env node
// Prove that every w3id.org redirect target under /ontology/ is an artifact this
// repository actually publishes.
//
// The persistent routes are the public contract, but they live in a file that
// Apache never validates against the build. Modularization multiplied them from
// a handful to ~50 and introduced generated artifacts (per-module JSON-LD and
// RDF/XML serializations, namespace catalogues) that exist only after
// `make export`. A renamed module, a dropped export flag, or a hand-edited rule
// therefore turns a persistent identifier into a 404 with nothing to catch it.
//
// A target is publishable when it is a committed file under static/ontology/, a
// manifest-declared export serialization, a manifest-declared namespace
// document, generated reference documentation, or the JSON-LD copy of a
// committed instance file.

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { releaseDirectories } from './publish-latest-ontology.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..')
const ontologyDir = join(repoRoot, 'static', 'ontology')
const htaccessPath = join(repoRoot, 'docs', 'ecosystem', 'w3id', 'sstim', '.htaccess')
const manifestPath = join(ontologyDir, 'manifest.json')

// Two, not one: the live line moved to the Community Group project site, while
// four frozen manifests keep a route to the origin-root deployment because their
// own contents state root-absolute paths (ledger M-01). Both publish the same
// static/ontology tree, so a target under either prefix is checked identically.
const SITE_PREFIXES = [
  'https://w3c-cg.github.io/sstim/ontology/',
  'https://labiosyncare.github.io/ontology/',
]

const sitePrefixOf = (target) => SITE_PREFIXES.find((prefix) => target.startsWith(prefix))
// Directory indexes produced by WIDOCO and pyLODE in the Pages workflow.
const GENERATED_DIRECTORIES = new Set(['', 'docs/', 'docs/vocab/'])
const EXPORT_EXTENSIONS = ['.jsonld', '.rdf']

// `latest/` is the stable path the bare ontology IRI resolves to (ADR 0055). It
// holds no committed bytes: `make publish-latest` copies the newest frozen
// snapshot there on every deploy and exports its JSON-LD and RDF/XML beside it.
// So a target under it is publishable exactly when the newest snapshot could
// produce it, which is what this checks — and a route naming a file that release
// does not contain still fails, as it should.
const LATEST_PREFIX = 'latest/'

function unescapeRegex(value) {
  return value.replace(/\\(.)/g, '$1')
}

// Expand `$1` in a redirect target against the alternation captured by its rule.
export function expandRule(pattern, target) {
  if (!target.includes('$1')) return [target]
  const group = pattern.match(/\(([^)]*)\)/)
  if (!group) {
    throw new Error(`rule target uses $1 but its pattern has no capture group: ${pattern}`)
  }
  return group[1]
    .split('|')
    .map((alternative) => target.replace('$1', unescapeRegex(alternative)))
}

// A rule whose version is a wildcard cannot be expanded into a file list: it
// deliberately routes releases that do not exist yet (ADR 0053). Those rules are
// proved instead by `sstim-w3id-snapshot-routes.mjs --check`, which executes
// them against every file in every frozen snapshot. The token is matched
// exactly, so this skips the version wildcard and nothing else — a hand-written
// rule with a different loose pattern still has to name a publishable target.
const VERSION_WILDCARD = '(\\d+\\.\\d+\\.\\d+)'

// The committed-record rules are patterns too (ADR 0065): they route records
// added after them, so they cannot be expanded into a file list either.
// check-w3id-record-routes.mjs proves them instead, by executing them against
// every committed record and every name that is not one. Matched exactly, like
// the version token, so no other loose pattern is excused by them.
export const RECORD_PATTERNS = new Set([
  'implementation/bsclab/(preset|protocol|experiment)/([a-z0-9-]+)/?',
  'implementation/bsclab/evidence/([a-z0-9-]+(?:/[a-z0-9-]+)*)/?',
  'ref/([A-Z][A-Z0-9_]*)/?',
])

export function routeTargets(htaccess) {
  const targets = []
  const ruleRe = /^RewriteRule\s+\^(\S*)\$\s+(\S+)\s+\[/gm
  let match
  while ((match = ruleRe.exec(htaccess)) !== null) {
    const [, pattern, target] = match
    // `- [R=406,L]` is the deliberate not-acceptable fallthrough, not a document.
    if (target === '-') continue
    if (pattern.startsWith(VERSION_WILDCARD)) continue
    if (RECORD_PATTERNS.has(pattern)) continue
    targets.push(...expandRule(pattern, target))
  }
  return targets
}

function publishableArtifacts(manifest) {
  const artifacts = new Set(['manifest.json', 'manifest.schema.json'])
  const exportable = [
    ...manifest.modules.filter((module) => module.release?.export),
    ...manifest.profiles.filter((profile) => profile.release?.export),
  ]
  for (const entry of exportable) {
    const base = entry.source.path.split('/').pop().replace(/\.ttl$/, '')
    for (const extension of EXPORT_EXTENSIONS) artifacts.add(`${base}${extension}`)
  }
  for (const document of manifest.namespaceDocuments ?? []) {
    for (const url of Object.values(document.runtime ?? {})) {
      artifacts.add(url.split('/').pop())
    }
  }
  return artifacts
}

// What publish-release-serializations.py derives at deploy for every frozen
// release (GB-09): the release's page, and its version document in JSON-LD and
// RDF/XML. The version document is chosen as the script and the snapshot routes
// choose it: the namespace catalogue where the release froze a manifest, the
// Kernel file before that. Only for a release that exists, so a route to a
// version never cut still fails here.
const RELEASE_PATH = /^(\d+\.\d+\.\d+)\/(.*)$/

export function isDerivedReleaseArtifact(relative, ontologyRoot = ontologyDir) {
  const release = RELEASE_PATH.exec(relative)
  if (!release) return false
  const directory = join(ontologyRoot, release[1])
  if (!existsSync(directory) || !statSync(directory).isDirectory()) return false
  const stem = existsSync(join(directory, 'manifest.json')) ? 'sstim-namespace' : 'sstim-core'
  return ['', `${stem}.jsonld`, `${stem}.rdf`].includes(release[2])
}

// `make export-records` writes the JSON-LD of every instance file beside it at
// deploy (scripts/export-records.py), so such a copy is publishable exactly
// when its Turtle is committed. The record documents under records/ get one
// too, but only the record patterns reach them, and those are proved by
// check-w3id-record-routes.mjs.
export function isInstanceJsonLd(relative, ontologyRoot = ontologyDir) {
  if (!relative.startsWith('instances/') || !relative.endsWith('.jsonld')) return false
  const turtle = join(ontologyRoot, relative.replace(/\.jsonld$/, '.ttl'))
  return existsSync(turtle) && statSync(turtle).isFile()
}

export function unpublishableTargets({ htaccess, manifest, ontologyRoot = ontologyDir }) {
  const generated = publishableArtifacts(manifest)
  const newestRelease = releaseDirectories(ontologyRoot)[0] ?? null
  const problems = []
  for (const target of new Set(routeTargets(htaccess))) {
    const prefix = sitePrefixOf(target)
    if (!prefix) continue
    let relative = target.slice(prefix.length)
    if (GENERATED_DIRECTORIES.has(relative)) continue

    // Resolve latest/ against the release it will be built from, then fall
    // through to the ordinary checks so nothing gets a weaker test for sitting
    // behind the alias.
    if (relative.startsWith(LATEST_PREFIX)) {
      if (!newestRelease) {
        problems.push(`${target} routes to latest/ but no frozen release exists to publish there`)
        continue
      }
      relative = join(newestRelease, relative.slice(LATEST_PREFIX.length))
    }

    if (generated.has(relative.split('/').pop()) && relative.startsWith(`${newestRelease}/`)) continue
    if (generated.has(relative)) continue
    if (isDerivedReleaseArtifact(relative, ontologyRoot)) continue
    if (isInstanceJsonLd(relative, ontologyRoot)) continue
    const committed = join(ontologyRoot, relative)
    if (existsSync(committed) && statSync(committed).isFile()) continue
    problems.push(
      `${target} is neither a committed static/ontology file nor a ` +
      'manifest-declared export or namespace document, nor the JSON-LD of a committed instance file',
    )
  }
  return problems.sort()
}

// An unversioned route must answer with a release, never with the development
// line (ADR 0055 for the bare namespace, ADR 0060 for every other route). The
// development line is what sits at the top of /ontology/, so a target there is
// a graph a consumer can neither pin nor cite. Until ADR 0060 sixteen module
// routes, four profiles, the manifest and two catalogues all answered from it,
// and every gate passed, because publishable was the only property checked.
// VoID and the instance files are catalogue records that no snapshot contains,
// so they are not ontology artifacts and do not match. Nor does context.jsonld:
// its route serves the live context, ADR 0060's one recorded exception.
const DEVELOPMENT_LINE_ARTIFACT =
  /^(?:sstim-[a-z0-9-]+\.(?:ttl|jsonld|rdf)|manifest(?:\.schema)?\.json)$/

export function developmentLineTargets(htaccess) {
  return [...new Set(routeTargets(htaccess))]
    .filter((target) => {
      const prefix = sitePrefixOf(target)
      return Boolean(prefix) && DEVELOPMENT_LINE_ARTIFACT.test(target.slice(prefix.length))
    })
    .sort()
}

function main() {
  const htaccess = readFileSync(htaccessPath, 'utf8')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const problems = unpublishableTargets({ htaccess, manifest })
  if (problems.length) {
    console.error(`check-w3id-route-targets: FAIL (${problems.length} unpublishable target(s))`)
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
  }
  const development = developmentLineTargets(htaccess)
  if (development.length) {
    console.error(
      `check-w3id-route-targets: FAIL (${development.length} target(s) serve the development ` +
      'line; an unversioned route answers from latest/, ADR 0060)',
    )
    for (const target of development) console.error(`  - ${target}`)
    process.exit(1)
  }
  const total = new Set(routeTargets(htaccess).filter(sitePrefixOf)).size
  console.log(
    `check-w3id-route-targets: PASS (${total} distinct /ontology/ targets publishable, ` +
    'none on the development line)',
  )
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
) {
  try {
    main()
  } catch (error) {
    console.error(`check-w3id-route-targets: FAIL — ${error.message}`)
    process.exit(1)
  }
}
