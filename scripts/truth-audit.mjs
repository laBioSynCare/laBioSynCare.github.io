#!/usr/bin/env node
// Assert that what the repository *says* matches what it *is*.
//
// This exists because the documentation drifted badly in a single day of work:
// the README advertised an ontology version two releases old and a module count
// that was wrong, PORTABLE_DEPLOYMENT listed as open two gaps that had been
// closed hours earlier, and SECURITY described as missing three things that
// shipped. None of it was caught, because prose has no test.
//
// The design rule here is the one that made `build-info.json` useful: **derive
// the facts, do not restate them.** A checker that hard-codes "the version is
// 0.12.0" is one more place to forget. The live suite and module inventory now
// come from manifest.json; the latest citable release and DOI come from
// void.ttl. Development and immutable release identity are intentionally
// distinct facts.
//
// Usage:  node scripts/truth-audit.mjs [--verbose]

import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { Parser } from 'n3'
import { RELEASE_MENTIONS, TYPED_ON_PURPOSE, syncMentions, typedReleases } from './release-mentions.mjs'
import { isMappingVersion, isSstimNpmVersion } from './truth-audit-version.js'
import {
  TOOL_COUNTS, brokenReferences, missingPaths, publishedVersions, registeredTools, staleInstalls, wrongToolCount,
} from './doc-references.mjs'
import { makeDispatcher } from '../packages/sstim-mcp/server.mjs'

const VERBOSE = process.argv.includes('--verbose')
const problems = []
const checks = []

const fail = (where, msg) => problems.push(`${where}: ${msg}`)
const ok = (what) => checks.push(what)
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null)

// ── the canonical facts, derived ─────────────────────────────────────────────

const core = read('static/ontology/sstim-core.ttl')
const voidTtl = read('static/ontology/void.ttl')
const citation = read('CITATION.cff')
const pkg = JSON.parse(read('package.json'))
const manifest = JSON.parse(read('static/ontology/manifest.json'))

const VERSION = manifest.suite.version
const RELEASE_VERSION = voidTtl?.match(/dcat:version\s+"([^"]+)"/)?.[1]
const VERSION_IRI = core?.match(/owl:versionIRI\s+<[^>]*\/([\d.]+)>/)?.[1]
const DOI = voidTtl?.match(/dct:hasVersion\s+<https:\/\/doi\.org\/([^>]+)>/)?.[1]
const MODULE_COUNT = manifest.modules.length
const APP_VERSION = pkg.version

if (!VERSION) fail('sstim-core.ttl', 'no owl:versionInfo found — cannot audit anything else')

// ── 1. the release identity agrees with itself ───────────────────────────────

if (VERSION && VERSION_IRI && VERSION !== VERSION_IRI) {
  fail('sstim-core.ttl', `owl:versionIRI says ${VERSION_IRI} but owl:versionInfo says ${VERSION}`)
} else if (VERSION?.includes('-') && VERSION_IRI) {
  fail('sstim-core.ttl', `development version ${VERSION} must not claim owl:versionIRI`)
} else ok(`core version identity (${VERSION})`)

const citationVersion = citation?.match(/^version:\s*(.+)$/m)?.[1]?.trim()
if (citationVersion && citationVersion !== RELEASE_VERSION) {
  fail('CITATION.cff', `version ${citationVersion} does not match the latest immutable release ${RELEASE_VERSION}`)
} else ok('CITATION.cff version')

const citationDoi = citation?.match(/^doi:\s*(.+)$/m)?.[1]?.trim()
if (DOI && citationDoi && citationDoi !== DOI) {
  fail('CITATION.cff', `doi ${citationDoi} does not match void.ttl's ${DOI}`)
} else ok('CITATION.cff DOI')

if (!RELEASE_VERSION || !existsSync(`static/ontology/${RELEASE_VERSION}`)) {
  fail('void.ttl', `dcat:version ${RELEASE_VERSION ?? '(missing)'} has no immutable snapshot`)
} else ok(`void.ttl immutable release (${RELEASE_VERSION})`)

// The entrance and the citation modal do not read CITATION.cff at runtime —
// they read `releaseMetadata.js`, which is where the numbers moved after the
// footer and the modal drifted apart. The prose scan below never saw them
// again, because it scans `+page.svelte` and the module is not prose: the file
// written to stop the drift went two releases stale, unguarded, and handed
// visitors a citation for a superseded version. Compare it to the derived
// facts rather than adding it to a regex sweep.
const releaseMeta = read('src/ui/entrance/releaseMetadata.js')
if (releaseMeta) {
  const field = (name) => releaseMeta.match(new RegExp(`^export const ${name} = '([^']+)'`, 'm'))?.[1]
  const conceptDoi = core?.match(/dct:identifier\s+"([^"]+)"/)?.[1]
  const citationDate = citation?.match(/^date-released:\s*(.+)$/m)?.[1]?.trim()
  // The citation title lived in three files at once, and the BSC Lab → SSTIM
  // Workbench rename had to touch all three. The modal now imports it, so this
  // is the one comparison that keeps the next rename from half-applying.
  const citationTitle = citation?.match(/^title:\s*"(.+)"\s*$/m)?.[1]?.trim()
  // The ontology's own identity, which the schema.org Dataset description in
  // src/ui/seo/datasetJsonLd.js publishes to crawlers. Structured data is read
  // by machines that will never notice a stale licence or title, so it is
  // compared here rather than trusted.
  const ontologyTitle = core?.match(/dct:title\s+"([^"]+)"@en/)?.[1]
  const ontologyLicense = core?.match(/dct:license\s+<([^>]+)>/)?.[1]
  const ontologyCreator = core?.match(/dct:creator\s+<([^>]+)>/)?.[1]
  const catalogueTtl = voidTtl?.match(
    /SSTIM namespace catalogue \(Turtle\)[\s\S]*?dcat:downloadURL\s+<([^>]+)>/,
  )?.[1]
  const expected = [
    ['RELEASE_VERSION', field('RELEASE_VERSION'), RELEASE_VERSION, 'void.ttl'],
    ['ONTOLOGY_TITLE', field('ONTOLOGY_TITLE'), ontologyTitle, 'sstim-core.ttl'],
    ['ONTOLOGY_LICENSE', field('ONTOLOGY_LICENSE'), ontologyLicense, 'sstim-core.ttl'],
    ['CREATOR_ORCID', field('CREATOR_ORCID'), ontologyCreator, 'sstim-core.ttl'],
    ['NAMESPACE_CATALOGUE_TTL', field('NAMESPACE_CATALOGUE_TTL'), catalogueTtl, 'void.ttl'],
    ['VERSION_DOI', field('VERSION_DOI'), DOI, 'void.ttl'],
    ['CONCEPT_DOI', field('CONCEPT_DOI'), conceptDoi, 'sstim-core.ttl'],
    ['RELEASE_DATE', field('RELEASE_DATE'), citationDate, 'CITATION.cff'],
    ['RELEASE_TITLE', field('RELEASE_TITLE'), citationTitle, 'CITATION.cff'],
  ]
  for (const [name, actual, want, source] of expected) {
    if (!want) continue
    if (actual !== want) {
      fail('src/ui/entrance/releaseMetadata.js', `${name} is ${actual ?? '(missing)'}; ${source} says ${want}`)
    }
  }
  ok('entrance release metadata matches the citable release')
} else {
  fail('truth-audit', 'src/ui/entrance/releaseMetadata.js is missing — the entrance citation check is stale, not the docs')
}

// Every module must carry the release version.
for (const module of manifest.modules) {
  const file = module.source.path
  const text = read(file)
  if (!text) { fail(file, 'listed in manifest but missing'); continue }
  const moduleVersion = text.match(/owl:versionInfo\s+"([^"]+)"/)?.[1]
  if (module.version !== VERSION || moduleVersion !== VERSION) {
    fail(file, `owl:versionInfo ${moduleVersion} diverges from the set's ${VERSION}`)
  }
}
ok(`all ${MODULE_COUNT} modules at ${VERSION}`)

// ── 2. prose does not advertise a superseded release ─────────────────────────

const PROSE = ['README.md', 'SECURITY.md', 'docs/technical/PORTABLE_DEPLOYMENT.md',
  'ROADMAP.md', 'TODO.md', 'src/routes/+page.svelte',
  // The entrance's copy source of record. It described the citation modal by
  // naming the version DOI and release inline, and was two releases stale —
  // unwatched, because the scan covered the page it specifies but not the
  // specification. Those identifiers now live only in releaseMetadata.js.
  'docs/technical/PUBLIC_ENTRANCE.md',
  // The maintained current-state summary calls itself the starting point for
  // ontology work, and its authoritative-facts table names the live line, the
  // citable release and its DOI. It was unwatched and went two releases stale —
  // the same failure as PUBLIC_ENTRANCE above, one directory over. The
  // improvement plan joins it because its phase notes name releases too.
  'docs/ontology/CURRENT_STATE.md', 'docs/ontology/IMPROVEMENT_PLAN.md',
  // The ontology docs restate release facts more than anything else in the
  // repository, and were the last place still advertising a superseded line.
  'static/ontology/README.md', 'docs/ontology/README.md',
  'docs/ontology/MODULE_ARCHITECTURE.md',
  'docs/ontology/PUBLICATION_AND_INTERLINKING_PLAN.md',
  'docs/ontology/REGISTRY_SUBMISSIONS.md', 'docs/ecosystem/w3id/README.md',
  'docs/ecosystem/w3id/sstim/README.md',
  // It named a superseded release as current for months, watched by nothing.
  'docs/ecosystem/ECOSYSTEM_INTEGRATION.md']

// Any SSTIM x.y.z that is not the current one, outside a changelog/history line.
const olderVersion = /\bv?(\d+\.\d+\.\d+)\b/g

// A pinned npm version is not an ontology release. A bare 0.x.y in prose
// remains subject to the release check; only an exact @sstim package/version
// token is exempt. Keep this per-match, not per-line: prose may mention both.
// Text that legitimately names an old version: history, changelogs, ranges
// ("v0.2.0 through v0.12.0"), and struck-through gap rows recording what a gap
// *used to say*. Without this the audit flags its own evidence of progress.
const IS_HISTORY = /histor|changelog|superseded|previous|prior|until 0\.|was |formerly|earlier|released in|through|snapshot|no longer|submitted|~~/i

// A table row carrying an ISO date is a log entry — a record of what was true
// on that date — not a claim about now. Registry submission logs and release
// tables are full of them, and flagging those would make the audit demand that
// history be rewritten every release.
const IS_DATED_LOG_ROW = (line) => line.trimStart().startsWith('|') && /\d{4}-\d{2}-\d{2}/.test(line)

// The same is true of a fenced submission record, which is the other shape those
// logs take: a ```text block with `Service:`, `Submitted version:` and a `Date:`.
// Cutting 0.16.0 flagged the KG Catalog record's `0.15.0` distribution URL, whose
// sha256 was hashed from the served bytes on the day it was submitted — a fact
// about 2026-08-18 that a later release cannot make untrue. Rewriting it to the
// new version would turn a verified record into a false one, which is a strictly
// worse failure than the stale prose this audit exists to catch.
function datedLogBlockLines(text) {
  const lines = text.split('\n')
  const exempt = new Set()
  let open = null
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) {
      if (open === null) {
        open = i
      } else {
        const block = lines.slice(open + 1, i)
        if (block.some((l) => /^\s*Date:\s*\d{4}-\d{2}-\d{2}/.test(l))) {
          for (let j = open; j <= i; j++) exempt.add(j + 1)
        }
        open = null
      }
    }
  }
  return exempt
}

for (const file of PROSE) {
  const text = read(file)
  if (!text) continue
  const loggedLines = datedLogBlockLines(text)
  text.split('\n').forEach((line, i) => {
    // History, changelogs and superseded-ADR notes legitimately name old versions.
    if (IS_HISTORY.test(line) || IS_DATED_LOG_ROW(line) || loggedLines.has(i + 1)) return
    if (!/sstim|ontology|release/i.test(line)) return
    for (const m of line.matchAll(olderVersion)) {
      const found = m[1]
      if (isSstimNpmVersion(line, m.index) || isMappingVersion(line, m.index)) continue
      if (found === VERSION.split('-', 1)[0] || found === RELEASE_VERSION || found === APP_VERSION) continue
      // Only complain about things shaped like an SSTIM release.
      if (!/^0\.\d+\.\d+$/.test(found)) continue
      fail(`${file}:${i + 1}`, `names SSTIM ${found} as if current; the release is ${VERSION}`)
    }
  })
}

ok('no superseded live/citable version in prose')

// The authoritative-facts table in CURRENT_STATE states the release identity as
// a claim about now, and the scan above cannot see it: its rows carry dates, so
// they pass as dated log rows. After 0.17.0 was cut the table went on naming
// 0.16.0 as citable, beside the 0.17.0 DOI, and said the development line had
// not been reopened, while every gate passed. Read the rows by their questions
// and compare them to the derived facts; a reworded question fails rather than
// silently dropping out of the check.
{
  const file = 'docs/ontology/CURRENT_STATE.md'
  const lines = read(file)?.split('\n')
  if (lines) {
    const row = (question) => lines.find((l) => l.startsWith(`| ${question} |`))
    const releaseDate = citation?.match(/^date-released:\s*(.+)$/m)?.[1]?.trim()
    const facts = [
      ['What is being edited?', VERSION, 'manifest.json'],
      ['What can be cited?', RELEASE_VERSION, 'void.ttl'],
      ['Which DOI identifies that release?', DOI, 'void.ttl'],
    ]
    for (const [question, want, source] of facts) {
      const line = row(question)
      if (!line) { fail(file, `the authoritative-facts row "${question}" is missing`); continue }
      const said = line.split('|')[2]?.match(/`([^`]+)`/)?.[1]
      if (want && said !== want) fail(file, `"${question}" says ${said ?? '(nothing)'}; ${source} says ${want}`)
    }
    const citedDate = row('What can be cited?')?.match(/released (\d{4}-\d{2}-\d{2})/)?.[1]
    if (citedDate && releaseDate && citedDate !== releaseDate) {
      fail(file, `"What can be cited?" gives ${citedDate}; CITATION.cff says the release is ${releaseDate}`)
    }
    ok('CURRENT_STATE authoritative facts match the live line and the citable release')
  }
}

// The scan above reads a list of files, so a number typed anywhere else goes
// stale unseen. The documents that mean the current release are therefore compared
// phrase by phrase, and a page of the site may not type a release number at all.
// scripts/release-mentions.mjs holds the phrases and the few exceptions.
{
  const date = citation?.match(/^date-released:\s*(.+)$/m)?.[1]?.trim()
  const documents = Object.entries(RELEASE_MENTIONS)
  for (const [file, phrases] of documents) {
    const { behind, missing } = syncMentions(read(file) ?? '', phrases, { version: RELEASE_VERSION, date })
    for (const phrase of behind) fail(file, `says "${phrase}"; the current release is ${RELEASE_VERSION}, of ${date}`)
    for (const phrase of missing) fail(file, `${phrase}; update RELEASE_MENTIONS in scripts/release-mentions.mjs`)
  }
  ok(`${documents.flatMap(([, phrases]) => phrases).length} phrases in ${documents.length} documents name ${RELEASE_VERSION} as the current release`)

  const pages = execSync("git ls-files src 'static/*.html' ':!static/ontology/[0-9]*'", { encoding: 'utf8' }).trim().split('\n')
    .filter((file) => /\.(js|svelte|html)$/.test(file) && !/\.test\.|\/fixtures\/|\/releaseMetadata\.js$/.test(file))
  for (const file of pages) {
    for (const version of typedReleases(read(file) ?? '', TYPED_ON_PURPOSE[file])) {
      fail(file, `types the release number ${version}; read RELEASE_VERSION from releaseMetadata.js, ` +
        'or give the reason it is fixed in scripts/release-mentions.mjs')
    }
  }
  ok(`${pages.length} files of the site type no release number that should be read`)
}

// A superseded *development* line is the error the check above cannot see:
// "0.13.0-dev" contains "0.13.0", which was a legitimate release number, so it
// read as current for a whole release cycle while naming a line that had moved
// on. Any `-dev` string that is not the live one is stale by construction.
const devPattern = /\b\d+\.\d+\.\d+-dev\b/g
for (const file of PROSE) {
  const text = read(file)
  if (!text) continue
  text.split('\n').forEach((line, i) => {
    if (IS_HISTORY.test(line) || IS_DATED_LOG_ROW(line)) return
    for (const m of line.matchAll(devPattern)) {
      if (m[0] === VERSION) continue
      fail(`${file}:${i + 1}`, `names ${m[0]} as the development line; it is ${VERSION}`)
    }
  })
}
ok('no superseded development line in prose')

// A superseded DOI in prose is the same class of error as a superseded version,
// and the first pass checked DOIs only among the machine-readable files.
if (DOI) {
  const doiPattern = /10\.5281\/zenodo\.\d+/g
  const conceptDoi = core?.match(/dct:identifier\s+"([^"]+)"/)?.[1]
  for (const file of PROSE) {
    const text = read(file)
    if (!text) continue
    text.split('\n').forEach((line, i) => {
      if (IS_HISTORY.test(line) || IS_DATED_LOG_ROW(line)) return
      for (const m of line.matchAll(doiPattern)) {
        // The concept DOI names every version and is correct anywhere.
        if (m[0] === DOI || m[0] === conceptDoi) continue
        fail(`${file}:${i + 1}`, `cites DOI ${m[0]}; the current version DOI is ${DOI}`)
      }
    })
  }
  ok('no superseded DOI in prose')
}

// ── 3. claims that a shipped capability is future work ───────────────────────
//
// Each entry pairs a claim with the evidence that refutes it. The evidence is
// checked too: if the file or target disappears, the claim becomes true again
// and this table must be revisited rather than silently protecting a lie.

const SHIPPED = [
  { capability: 'Reproducible package', evidence: ['flake.nix'], command: 'nix build --rebuild',
    stale: [/no bit-reproducible/i, /reproducib\w+ package (is )?(still )?(absent|missing|planned)/i] },
  { capability: 'NixOS deployment', evidence: ['nix/modules/bsc-lab.nix', 'nix/tests/bsc-lab.nix'],
    command: 'nix flake check', stale: [/no NixOS module/i, /NixOS module.{0,24}(planned|future|absent)/i] },
  { capability: 'OCI deployment', evidence: ['nix/oci.nix'], command: 'nix build .#oci',
    stale: [/no container image/i, /container image.{0,24}(planned|future|absent)/i] },
  { capability: 'Runtime configuration', evidence: ['src/config/runtimeConfig.js'],
    command: 'NixOS VM two-config subtest',
    stale: [/Firebase config(uration)? is build-time only/i, /no runtime configuration/i,
            /must rebuild to change backends/i] },
  { capability: 'Instance backup and migration', evidence: ['src/portability/instanceExport.js',
      'scripts/migration-two-origin.mjs'], command: 'make migrate-test',
    stale: [/backup,? restore and (instance |cross-instance )?migration are (the )?(next|not)/i,
            /[Cc]omplete instance backup, restore and cross-instance migration (is|are) not/i,
            /no complete backup or cross-instance migration/i] },
  { capability: 'Session interoperability', evidence: ['src/portability/sessionPackage.js',
      'scripts/session-conformance.mjs'], command: 'make session-conformance',
    stale: [/[Pp]atch export is a dead end/i, /no bridge to catalogue JSON or SSTIM RDF/i,
            /studio is a design surface wired to nothing downstream/i] },
  { capability: 'Deployment identity', evidence: ['scripts/gen-build-info.mjs', 'scripts/verify-deploy.mjs'],
    command: 'make verify-deploy', stale: [/no way to tell which commit is deployed/i] },
  { capability: 'Boundary enforcement', evidence: ['src/portability/sessionPackage.js'],
    command: 'session-conformance privacy assertions',
    stale: [/[Nn]o automated public\/private boundary tests/i] },
  // Both seams of ADR 0038 exist. What is missing is a second real identity
  // *provider*, which is a different claim — "the seam is untouched" was still
  // being asserted in PORTABLE_DEPLOYMENT after nine consumers had migrated to
  // it, and in the ADR's own status line while its successor described it as done.
  { capability: 'Identity seam', evidence: ['src/identity/IdentityProvider.js',
      'src/identity/identityProvider.conformance.test.js', 'src/storage/PatchStore.js'],
    command: 'identityProvider.conformance.test.js',
    stale: [/identity seam is untouched/i, /no implementation exists yet/i,
            /gated on the identity seam/i, /identity seam.{0,20}(is )?(still )?(planned|absent|missing)/i] },
]

// PATCH_STUDIO carried the exact sentence this table already listed as stale
// ("the studio is a design surface wired to nothing downstream") for as long as
// the table existed, because the scan never looked at it. A claim table is only
// as good as the set of files it reads.
const auditable = PROSE.concat(['docs/technical/SESSION_PACKAGE.md',
  'docs/technical/PATCH_STUDIO.md', 'docs/technical/PRIVATE_SYNC.md',
  'src/README.md', 'src/engines/README.md', 'CONTRIBUTING.md'])
for (const { capability, evidence, stale } of SHIPPED) {
  const missing = evidence.filter((f) => !existsSync(f))
  if (missing.length) {
    fail('truth-audit', `${capability}: evidence missing (${missing.join(', ')}) — the claim table is stale, not the docs`)
    continue
  }
  for (const file of auditable) {
    const text = read(file)
    if (!text) continue
    text.split('\n').forEach((line, i) => {
      if (IS_HISTORY.test(line)) return
      // Strike-through marks text the document is explicitly retracting, which
      // is the opposite of a stale claim.
      if (line.includes('~~')) return
      for (const pattern of stale) {
        if (pattern.test(line)) {
          fail(`${file}:${i + 1}`, `describes "${capability}" as missing, but it shipped`)
        }
      }
    })
  }
}
ok(`${SHIPPED.length} shipped capabilities have evidence and no stale denial`)

// ── 4. every relative link in the docs resolves ──────────────────────────────
//
// A dead link is the one documentation defect with no judgement call attached:
// it is always wrong, and it is invisible until someone clicks. Three had been
// sitting in the tree — a file deleted by a refactor, and a review that moved a
// directory deeper without updating its own ADR links. Reorganising docs is
// exactly when these appear, which is exactly when nobody is checking.

const MD_LINK = /\[[^\]]*\]\(([^)\s]+)\)/g
const tracked = execSync('git ls-files "*.md"', { encoding: 'utf8' }).trim().split('\n')
let links = 0

for (const file of tracked) {
  const text = read(file)
  if (!text) continue
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(MD_LINK)) {
      const [target] = m[1].split('#')
      if (!target || /^(https?:|mailto:|\/\/)/.test(target)) continue
      links++
      if (!existsSync(resolve(dirname(file), target))) {
        fail(`${file}:${i + 1}`, `link target does not exist: ${target}`)
      }
    }
  })
}
ok(`${links} relative doc links resolve`)

// ── what else a document names ───────────────────────────────────────────────
//
// A link is not the only reference that breaks. A guide went on installing
// 0.4.0 for 18 days after 0.4.2 came out, and documents counted the servers'
// tools, named make targets and pointed at headings that nothing compared with
// the thing itself. scripts/doc-references.mjs holds the rules and exceptions.
{
  const living = tracked.filter((file) => !/^static\/ontology\/\d/.test(file))
  const files = new Set(execSync('git ls-files', { encoding: 'utf8', maxBuffer: 1 << 26 }).trim().split('\n'))
  const folders = new Set()
  for (const file of files) {
    const parts = file.split('/')
    while (parts.pop() && parts.length) folders.add(parts.join('/'))
  }
  const targets = new Set([...read('Makefile').matchAll(/^([A-Za-z0-9_. -]+):(?!=)/gm)].flatMap((m) => m[1].split(' ')))
  const scripts = new Set(Object.keys(pkg.scripts))
  const published = publishedVersions(read('packages/README.md'))
  const texts = new Map(living.map((file) => [file, read(file)]).filter(([, text]) => text != null))
  const textOf = (file) => texts.get(file) ?? null
  for (const [file, text] of texts) {
    for (const [line, message] of [
      ...brokenReferences(file, text, { targets, scripts, textOf }),
      ...missingPaths(file, text, { files, folders }),
      ...staleInstalls(file, text, published),
    ]) fail(`${file}:${line}`, message)
  }
  if (Object.keys(published).length !== 2) fail('packages/README.md', 'the release table no longer lists both npm packages')
  ok(`headings, commands, paths and install versions named in ${texts.size} documents exist`)

  const dispatch = makeDispatcher()
  await dispatch({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {} } })
  await dispatch({ jsonrpc: '2.0', method: 'notifications/initialized' })
  const listed = await dispatch({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
  const counts = {
    stdio: listed.result?.tools.length,
    hosted: registeredTools(read('services/sstim-mcp-remote/netlify/functions/mcp.mjs')).size,
  }
  for (const [file, phrase, server] of TOOL_COUNTS) {
    const problem = wrongToolCount(read(file), phrase, counts[server])
    if (problem) fail(file, problem)
  }
  ok(`${TOOL_COUNTS.length} sentences count the servers' tools (${counts.stdio} local, ${counts.hosted} hosted)`)
}

// ── the changelog's own link references ──────────────────────────────────────
//
// Keep a Changelog writes section headings as `## [X.Y.Z]`, which renders as a
// literal `[0.15.0]` unless a matching link definition exists at the foot of the
// file. Nothing regenerates that block: `release-prepare` renames the Unreleased
// section and stops there, so a release silently leaves its own heading
// unlinked. By 0.15.0, 11 of 15 sections had no definition and `[Unreleased]`
// still compared from v0.8.0 — seven releases stale, and invisible because a
// broken *reference* degrades to plain text rather than to a dead link the
// resolver above would have caught.
const changelogText = read('CHANGELOG.md') ?? ''
let changelogTags
try {
  changelogTags = new Set(
    execSync('git tag', { encoding: 'utf8' }).trim().split('\n').filter(Boolean),
  )
} catch {
  changelogTags = new Set()
}
const changelogSections = [...changelogText.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((m) => m[1])
const changelogDefs = new Map(
  [...changelogText.matchAll(/^\[(Unreleased|\d+\.\d+\.\d+)\]: (\S+)$/gm)].map((m) => [m[1], m[2]]),
)

// Seeing no tags means the instrument is blind, not that thirteen releases were
// never tagged — CLAUDE.md §3.6. actions/checkout fetches no tags by default, and
// this check read that silence as absence in both directions at once: the section
// loop below skips on a missing tag and so passed silently, while the definition
// loop fails on one and reported every release as naming a tag that does not
// exist. Answering "incomplete" is the only honest output, and it must fail
// rather than pass, or a tagless CI would quietly stop checking the changelog.
if (changelogTags.size === 0) {
  fail(
    'CHANGELOG.md',
    'no git tags visible, so the changelog link check is INCOMPLETE, not failing — ' +
      'in CI set actions/checkout `fetch-tags: true`; locally run `git fetch --tags`',
  )
}

for (const version of changelogTags.size === 0 ? [] : changelogSections) {
  // 0.1.0 and 0.4.0 were never tagged, so they have no release to point at.
  if (!changelogTags.has(`v${version}`)) continue
  const target = changelogDefs.get(version)
  if (!target) {
    fail('CHANGELOG.md', `section [${version}] has no link definition at the foot of the file`)
  } else if (!target.includes(`v${version}`)) {
    fail('CHANGELOG.md', `link definition for [${version}] does not point at v${version}: ${target}`)
  }
}
for (const [version, target] of changelogTags.size === 0 ? [] : changelogDefs) {
  if (version === 'Unreleased') continue
  // The version being cut is legitimately untagged: `release-prepare` writes its
  // section and link definition, and the tag is created several steps later, on
  // the snapshot commit. Failing here would make a release impossible to prepare
  // without either a broken gate or a deliberately incomplete changelog — the
  // state that left eleven sections unlinked in the first place.
  if (!changelogTags.has(`v${version}`) && version !== RELEASE_VERSION) {
    fail('CHANGELOG.md', `link definition [${version}] names a tag that does not exist`)
  }
  if (!changelogSections.includes(version)) {
    fail('CHANGELOG.md', `link definition [${version}] has no matching section`)
  }
  void target
}
// The Unreleased diff must start at the newest release, or it advertises a
// range that silently swallows whole releases — which is exactly what it did.
const unreleasedTarget = changelogDefs.get('Unreleased')
if (!unreleasedTarget) {
  fail('CHANGELOG.md', 'no [Unreleased] link definition')
} else if (!unreleasedTarget.includes(`v${RELEASE_VERSION}...`)) {
  fail(
    'CHANGELOG.md',
    `[Unreleased] compares from ${unreleasedTarget.split('/').pop()}; the release is v${RELEASE_VERSION}`,
  )
}
ok(`changelog: ${changelogSections.length} sections, every tagged one linked`)

// ── 5. prose totals agree with the generated term index ──────────────────────
//
// Adding six concepts for ADR 0025 left ten sentences across seven documents
// saying "545 concepts" — including the release changelog, the public README's
// call for translators, and an unsent enquiry to ShowVoc that would have quoted
// a stale figure to a registry. The count is generated into TERM_INDEX.md and
// CI-checked there, so the number itself was never in doubt; nothing compared
// the prose to it.
//
// Only *totals* are checked. "269 of 545 concepts carried all four" is a
// measurement of 2026-08-18 and stays true forever, so the patterns below match
// "all N" and "of the N" — the shapes a present-tense total takes — and leave a
// bare "of N" alone. That distinction is the whole reason this can be gated at
// all rather than nagging about every number in a history section.
const termIndex = read('docs/ontology/TERM_INDEX.md') ?? ''
const indexCounts = termIndex.match(/(\d+) classes · (\d+) properties · (\d+) concepts/)
if (!indexCounts) {
  fail('docs/ontology/TERM_INDEX.md', 'no "N classes · N properties · N concepts" line to check prose against')
} else {
  const totals = { classes: indexCounts[1], properties: indexCounts[2], concepts: indexCounts[3] }
  const TOTAL_CLAIM = /\b(?:all|of the)\s+(\d+)\s+(concepts|classes|properties)\b/g
  // The ShowVoc enquiry draft was scanned here until 2026-09-09, when
  // docs/ontology/outreach/ moved to the access-limited correspondence tree.
  // An outbound draft quoting term totals is now unchecked by this gate: read
  // the totals off TERM_INDEX.md before sending one.
  const scanned = ['README.md', 'CHANGELOG.md', 'TODO.md', 'docs/ontology/CURRENT_STATE.md',
    'docs/ontology/IMPROVEMENT_PLAN.md', 'docs/ontology/REGISTRY_SUBMISSIONS.md']
  let claims = 0
  for (const file of scanned) {
    let text = read(file)
    if (!text) continue
    // A released changelog section is history: its totals were true of that
    // release and must not move when the vocabulary grows. Until 2026-10-06 they
    // were scanned too, and c8ef5d9 changed the 0.16.0 section's 545 to 551 to
    // satisfy this check. Only [Unreleased] speaks in the present tense.
    if (file === 'CHANGELOG.md') {
      const released = text.search(/\n## \[\d+\.\d+\.\d+\]/)
      if (released !== -1) text = text.slice(0, released)
    }
    text.split('\n').forEach((line, i) => {
      if (IS_HISTORY.test(line)) return
      for (const m of line.matchAll(TOTAL_CLAIM)) {
        claims++
        if (m[1] !== totals[m[2]]) {
          fail(file, `line ${i + 1} claims ${m[1]} ${m[2]}; the term index says ${totals[m[2]]}`)
        }
      }
    })
  }
  ok(`${claims} prose totals match the term index (${totals.concepts} concepts)`)
}

// ── 7. CURRENT_STATE's instance totals agree with the instances ─────────────
//
// CURRENT_STATE is the page every session starts from. Its data paragraph said
// "two reference presets" and "seven DOI-identified references" for weeks after
// the catalog grew to five and eleven (GB-07): the term totals above were
// checked, and nothing compared the instance totals to the files. Each phrase is
// counted from the committed instances by the type it names, and a phrase that
// stops appearing fails too, so a rewording cannot retire the check silently.

{
  const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type'
  const IDENTIFIER = 'http://purl.org/dc/terms/identifier'
  const quadsIn = (dir) => {
    const path = join('static/ontology/instances', dir)
    return existsSync(path)
      ? readdirSync(path).filter((f) => f.endsWith('.ttl'))
        .flatMap((f) => new Parser().parse(readFileSync(join(path, f), 'utf8')))
      : []
  }
  const typed = (quads, type) =>
    new Set(quads.filter((q) => q.predicate.value === RDF_TYPE && q.object.value === type).map((q) => q.subject.value))
  const references = quadsIn('references')
  const doiIdentified = [...typed(references, 'https://w3id.org/sstim#PublicSafeReference')]
    .filter((s) => references.some((q) =>
      q.subject.value === s && q.predicate.value === IDENTIFIER && /^doi:/i.test(q.object.value)))
  const totals = [
    ['reference protocols', typed(quadsIn('protocols'), 'https://w3id.org/sstim#SensoryStimulationProtocol').size],
    ['reference presets', typed(quadsIn('presets'), 'https://w3id.org/sstim#Preset').size],
    ['DOI-identified references', doiIdentified.length],
    ['exploratory exposure examples', typed(quadsIn('experiments'), 'https://w3id.org/sstim/exposure#ExploratoryProtocol').size],
  ]
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
    'nineteen', 'twenty']
  const state = (read('docs/ontology/CURRENT_STATE.md') ?? '').replace(/\s+/g, ' ')
  for (const [phrase, actual] of totals) {
    const stated = state.match(new RegExp(`\\b(\\w+) ${phrase}\\b`))?.[1]
    const value = stated && (/^\d+$/.test(stated) ? Number(stated) : WORDS.indexOf(stated.toLowerCase()))
    if (!stated) fail('docs/ontology/CURRENT_STATE.md', `no "<number> ${phrase}" total to check against the instances`)
    else if (value !== actual) fail('docs/ontology/CURRENT_STATE.md', `says ${stated} ${phrase}; the instances hold ${actual}`)
  }
  ok(`CURRENT_STATE instance totals match the instances (${totals.map(([p, n]) => `${n} ${p}`).join(', ')})`)
}

// ── 8. the Kernel records every release, newest first ───────────────────────
//
// Each frozen release states what changed in a skos:historyNote on the Kernel.
// release-prepare refuses to cut without one, but only from 0.15.0 on: 0.8.0
// shipped without a note, and the notes ran 0.18, 0.17, 0.16, then 0.1 upward
// with 0.9 before 0.7 (GB-07). Every frozen directory needs its note, and the
// notes run newest first, the order a reader of the file expects.

{
  const kernelText = read('static/ontology/sstim-core.ttl') ?? ''
  const noted = [...kernelText.matchAll(/"v(\d+)\.(\d+)\.(\d+)( erratum)? \(/g)]
    .map((m) => ({ version: `${m[1]}.${m[2]}.${m[3]}`, key: [Number(m[1]), Number(m[2]), Number(m[3]), m[4] ? 1 : 0] }))
  const frozen = readdirSync('static/ontology').filter((name) => /^\d+\.\d+\.\d+$/.test(name))
  for (const version of frozen) {
    if (!noted.some((n) => n.version === version)) {
      fail('static/ontology/sstim-core.ttl', `the frozen ${version} release has no "v${version} (…)" history note`)
    }
  }
  const before = (a, b) => a.key.findIndex((v, i) => v !== b.key[i])
  for (let i = 1; i < noted.length; i++) {
    const at = before(noted[i - 1], noted[i])
    if (at === -1 || noted[i - 1].key[at] < noted[i].key[at]) {
      fail('static/ontology/sstim-core.ttl', `history note v${noted[i].version} follows v${noted[i - 1].version}; notes run newest first`)
      break
    }
  }
  ok(`Kernel history notes: all ${frozen.length} frozen releases recorded, newest first`)
}

// ── 6. the Zenodo description states the release it actually describes ───────
//
// `.zenodo.json` is the description of every deposit and of every metadata sync
// after one, and it names the release and quotes the term totals. Nothing
// regenerates it, so both go stale at the next release and the archive of record
// then misdescribes itself to anyone who cites it. This is the only guard: a
// deposit sends whatever the file says.
//
// Its totals are the release's, counted from the frozen snapshot by the term
// index's own code. Until 2026-10-06 they were compared with the live index,
// which is the same number only until the development line adds a term: GB-01
// added five, and this check then demanded a description reading "This release
// freezes SSTIM 0.18.0" with totals 0.18.0 does not have.

{
  const zenodo = read('.zenodo.json')
  if (!zenodo) {
    fail('.zenodo.json', 'missing; the deposit and sync both read it')
  } else {
    const record = JSON.parse(zenodo)
    const description = record.description ?? ''
    const stated = { classes: null, properties: null, concepts: null, modules: null }
    for (const key of Object.keys(stated)) {
      // The lookbehind is what keeps "CC BY 4.0: 18 modules" from reading the
      // 0 of the licence version as the module count: the number has to start a
      // number, and at most two words may stand between it and the noun.
      const claim = new RegExp(`(?<![\\d.])(\\d+)(?:\\s+[A-Za-z]+){0,2}\\s+${key}\\b`)
      stated[key] = description.match(claim)?.[1] ?? null
    }
    let released = null
    try {
      released = JSON.parse(execSync(
        `python3 scripts/generate-term-index.py --counts ${RELEASE_VERSION}`,
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
      ))
    } catch (error) {
      // An unreachable count must not read as agreement (CLAUDE.md §3.6).
      fail('.zenodo.json', `cannot count the ${RELEASE_VERSION} release: ${String(error.stderr || error.message).trim().split('\n').pop()}`)
    }
    const wanted = {
      classes: released && String(released.classes),
      properties: released && String(released.properties),
      concepts: released && String(released.concepts),
      modules: released && String(released.modules),
    }
    for (const [key, value] of Object.entries(stated)) {
      if (value && released && value !== wanted[key]) {
        fail('.zenodo.json', `the description claims ${value} ${key}; the ${RELEASE_VERSION} release has ${wanted[key]}`)
      }
    }
    // A version other than the citable one is the stale-after-release case: the
    // file still describes the release before the one being deposited.
    for (const version of description.match(/\b\d+\.\d+\.\d+\b/g) ?? []) {
      if (version !== RELEASE_VERSION) {
        fail('.zenodo.json', `the description names ${version}; the citable release is ${RELEASE_VERSION}`)
      }
    }
    // `related_identifiers` goes stale the same way and the description check
    // cannot see it: `hasPart` names this release's own version IRI, so from the
    // next release onward the archive of record claims to contain the previous
    // one. Added after 0.17.0 shipped with 0.16.0 still written there.
    for (const related of record.related_identifiers ?? []) {
      const named = String(related.identifier ?? '').match(/w3id\.org\/sstim\/(\d+\.\d+\.\d+)\b/)?.[1]
      if (named && named !== RELEASE_VERSION) {
        fail('.zenodo.json', `${related.relation} names ${named}; the citable release is ${RELEASE_VERSION}`)
      }
    }
    ok(`zenodo description and related identifiers describe ${RELEASE_VERSION}`)
  }
}

// ── report ───────────────────────────────────────────────────────────────────

if (VERBOSE || problems.length === 0) {
  console.log('truth-audit: derived facts')
  console.log(`  SSTIM version   ${VERSION}`)
  console.log(`  citable release ${RELEASE_VERSION}`)
  console.log(`  version DOI     ${DOI ?? '(none recorded)'}`)
  console.log(`  ontology modules ${MODULE_COUNT}`)
  console.log(`  app version     ${APP_VERSION}`)
  console.log()
}

if (problems.length > 0) {
  console.error(`truth-audit: FAILED (${problems.length} issue(s))`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(`truth-audit: passed (${checks.length} checks)`)
for (const c of checks) console.log(`  ok  ${c}`)
