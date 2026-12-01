// Find and explain SSTIM terms, from the Concept Reference API each release
// publishes.
//
//     import { search, explain } from '@sstim/core'
//     for (const match of await search('40 Hz')) console.log(match.curie, match.label)
//     console.log(formatTerm(await explain('gamma-40')))
//
// The API is static JSON: per release, one catalogue of every term and one
// record per term. A search runs here, against the catalogue, with the scoring
// the MCP server uses and the Python client's tie-break, so the same query
// against the same release gives the same answer in all three. Browser-safe:
// it needs only fetch, and caches in memory. Results are plain objects with the
// fields, and the names, of the Python client's Match.as_dict() and
// Term.as_dict(), which is what `sstim search --json` and `sstim explain
// --json` print in both.

import { SstimError } from './resolve.js'

export const API = 'https://w3c-cg.github.io/sstim/api/v1/'
export const KINDS = ['class', 'property', 'concept']
const VERSION = /^\d+\.\d+\.\d+$/
const TERM_PATH = /^terms\/[a-f0-9]{64}\.json$/
const LANGUAGES = ['en', 'it', 'pt', 'es']
// Display only: relationships print as CURIEs where SSTIM's prefixes apply,
// the prefixes the API itself writes CURIEs with.
const PREFIXES = [
  ['sstim-eco:', 'https://w3id.org/sstim/ecosystem#'],
  ['sstim-ex:', 'https://w3id.org/sstim/exposure#'],
  ['sstim-v:', 'https://w3id.org/sstim/vocab#'],
  ['sstim:', 'https://w3id.org/sstim#'],
  ['skos:', 'http://www.w3.org/2004/02/skos/core#']
]
// How many records the fallback notation lookup reads at most.
const NOTATION_READS = 12

const cache = new Map()

async function sha256Hex (text) {
  // Web Crypto in browsers and Node 19+; node:crypto where Node 18 hides it.
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
  }
  const { createHash } = await import('node:crypto')
  return createHash('sha256').update(text).digest('hex')
}

function apiBase (api) {
  if (typeof api !== 'string' || !api.endsWith('/api/v1/')) {
    throw new SstimError(`the API base must end in /api/v1/, got ${api}`)
  }
  return api
}

async function read (base, relative, fetchImpl) {
  const url = new URL(relative, base).href
  // Release documents never change once published; the discovery document
  // moves with every release, so it is always read fresh.
  const keep = relative.startsWith('releases/')
  if (keep && cache.has(url)) return cache.get(url)
  let response
  try {
    response = await fetchImpl(url, { headers: { Accept: 'application/json' } })
  } catch (error) {
    throw new SstimError(`could not fetch ${url}: ${error.message}`)
  }
  if (!response.ok) throw new SstimError(`could not fetch ${url}: HTTP ${response.status}`)
  let data
  try {
    data = await response.json()
  } catch (error) {
    throw new SstimError(`${url} did not serve JSON: ${error.message}`)
  }
  if (keep) cache.set(url, data)
  return data
}

async function catalog (release, base, fetchImpl) {
  if (release == null) {
    const discovery = await read(base, 'index.json', fetchImpl)
    if (discovery?.model !== 'sstim-concept-reference-discovery-v1') {
      throw new SstimError(`${base}index.json is not an SSTIM Concept Reference discovery document`)
    }
    release = discovery.latestRelease
  }
  if (typeof release !== 'string' || !VERSION.test(release)) {
    throw new SstimError(`a release is X.Y.Z, got ${release}`)
  }
  const data = await read(base, `releases/${release}/index.json`, fetchImpl)
  if (data?.model !== 'sstim-concept-reference-v1' || data.release !== release || !Array.isArray(data.terms)) {
    throw new SstimError(`no SSTIM concept catalogue for release ${release} at ${base}`)
  }
  return data
}

// The MCP server's scoring, rule for rule. Ties break on the lowercased label,
// then the label, then the IRI, by code point, as the Python client does.
function rank (query, entries, { kind, includeDeprecated }) {
  const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
  const hits = []
  for (const entry of entries) {
    if (kind && entry.kind !== kind) continue
    if (!includeDeprecated && entry.deprecated) continue
    const names = [entry.curie, entry.label, entry.iri, ...(entry.alternativeLabels ?? []).map(x => x.value)]
      .map(x => String(x ?? '').toLowerCase())
    const fields = [...names, String(entry.definition ?? '').toLowerCase()]
    let score = 0
    if (fields.some(x => x === query)) score = 4
    else if (fields.some(x => x.startsWith(query))) score = 3
    else if (names.some(x => x.includes(query))) score = 2
    else if (fields.at(-1).includes(query)) score = 1
    if (score) hits.push({ score, entry })
  }
  hits.sort((a, b) => b.score - a.score ||
    byCodePoint(String(a.entry.label ?? '').toLowerCase(), String(b.entry.label ?? '').toLowerCase()) ||
    byCodePoint(String(a.entry.label ?? ''), String(b.entry.label ?? '')) ||
    byCodePoint(String(a.entry.iri ?? ''), String(b.entry.iri ?? '')))
  return hits.map(hit => hit.entry)
}

/**
 * Terms whose name, label or definition contains `query`, best first. `kind`
 * narrows to 'class', 'property' or 'concept'; deprecated terms are left out
 * unless asked for. With no `release`, the newest one is read.
 */
export async function search (query, {
  release = null, kind = null, limit = 10, includeDeprecated = false,
  api = API, fetch: fetchImpl = globalThis.fetch
} = {}) {
  if (typeof query !== 'string' || query.trim().length < 2 || query.length > 160) {
    throw new SstimError('query must be 2 to 160 characters')
  }
  if (kind != null && !KINDS.includes(kind)) {
    throw new SstimError(`kind ${JSON.stringify(kind)} is not one of: ${KINDS.join(', ')}`)
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new SstimError('limit must be an integer from 1 to 100')
  }
  const data = await catalog(release, apiBase(api), fetchImpl)
  return rank(query.trim().toLowerCase(), data.terms, { kind, includeDeprecated })
    .slice(0, limit)
    .map(e => ({
      iri: e.iri,
      curie: e.curie,
      label: e.label,
      kind: e.kind,
      module: e.module ?? '',
      deprecated: Boolean(e.deprecated),
      release: data.release,
      definition: e.definition ?? null
    }))
}

const localName = (iri) => iri.split(/[#/]/).at(-1)
const squash = (text) => text.toLowerCase().replace(/[^0-9a-z]/g, '')

async function record (base, release, entry, fetchImpl) {
  const expected = `terms/${await sha256Hex(entry.iri)}.json`
  if (!TERM_PATH.test(entry.path ?? '') || entry.path !== expected) {
    throw new SstimError(`the catalogue gives ${entry.iri} an invalid record path`)
  }
  const data = await read(base, `releases/${release}/${entry.path}`, fetchImpl)
  if (data?.iri !== entry.iri || data.version !== release) {
    throw new SstimError(`the record for ${entry.iri} does not match its catalogue`)
  }
  return data
}

const named = (values, lowered) => (values ?? []).some(v => String(v.value ?? '').toLowerCase() === lowered)

/**
 * The terms carrying a notation. The catalogue lists notations since
 * 2026-12-01; one built before lists none, and then the records are read of the
 * few terms whose local name holds every word of the notation.
 */
async function byNotation (base, release, entries, lowered, fetchImpl) {
  if (entries.some(e => 'notations' in e)) return entries.filter(e => named(e.notations, lowered))
  const words = lowered.split(/[^0-9a-z]+/).filter(Boolean)
  if (words.length === 0) return []
  const exact = squash(lowered)
  const candidates = entries.filter(e => words.every(w => squash(localName(e.iri)).includes(w)))
    .sort((a, b) => (squash(localName(a.iri)) === exact ? 0 : 1) - (squash(localName(b.iri)) === exact ? 0 : 1) ||
      localName(a.iri).length - localName(b.iri).length)
  const found = []
  for (const entry of candidates.slice(0, NOTATION_READS)) {
    if (named((await record(base, release, entry, fetchImpl)).notations, lowered)) found.push(entry)
  }
  return found
}

/**
 * One term in full, found by IRI, CURIE, label, notation or alternative label:
 * explain('gamma-40'), explain('sstim-v:gamma40') and explain('Gamma 40 Hz')
 * name the same concept. A name is tried as an IRI or CURIE, then as the label
 * a term is shown by, then as a notation, then as an alternative label, and the
 * first that fits wins: 'SMR' is the band whose label it is, not the rhythm
 * that lists it as an alternative. A name that fits several terms throws
 * SstimError naming them; one that fits none, the closest matches.
 */
export async function explain (term, { release = null, api = API, fetch: fetchImpl = globalThis.fetch } = {}) {
  if (typeof term !== 'string' || !term.trim() || term.length > 1024) {
    throw new SstimError('term must be a non-empty IRI, CURIE, label or notation')
  }
  const wanted = term.trim()
  const lowered = wanted.toLowerCase()
  const base = apiBase(api)
  const data = await catalog(release, base, fetchImpl)
  const entries = data.terms

  let found = entries.filter(e => e.iri === wanted || e.curie === wanted)
  if (found.length === 0) found = entries.filter(e => String(e.label ?? '').toLowerCase() === lowered)
  if (found.length === 0) found = await byNotation(base, data.release, entries, lowered, fetchImpl)
  if (found.length === 0) found = entries.filter(e => named(e.alternativeLabels, lowered))
  if (found.length > 1) {
    throw new SstimError(`several terms in SSTIM ${data.release} answer to ${JSON.stringify(wanted)}: ` +
      `${found.map(e => e.curie).join(', ')}. Use an exact IRI or CURIE.`)
  }
  if (found.length === 0) {
    const nearby = wanted.length >= 2 && wanted.length <= 160
      ? (await search(wanted, { release: data.release, api, fetch: fetchImpl, limit: 5 })).map(m => m.curie).join(', ')
      : ''
    throw new SstimError(`no term in SSTIM ${data.release} answers to ${JSON.stringify(wanted)}` +
      `${nearby ? `; closest: ${nearby}` : ''}. Use an exact IRI or CURIE.`)
  }

  const full = await record(base, data.release, found[0], fetchImpl)
  const perLanguage = (items) => {
    const out = {}
    for (const item of items ?? []) {
      const language = item.language ?? ''
      if (!(language in out)) out[language] = item.value ?? ''
    }
    return out
  }
  const labels = perLanguage(full.labels)
  const definitions = perLanguage(full.definitions)
  return {
    iri: full.iri,
    curie: full.curie ?? found[0].curie,
    kind: full.kind ?? found[0].kind,
    module: full.module ?? '',
    release: data.release,
    deprecated: Boolean(full.deprecated),
    label: labels.en ?? Object.values(labels)[0] ?? full.curie,
    definition: definitions.en ?? Object.values(definitions)[0] ?? null,
    labels,
    definitions,
    scopeNotes: perLanguage(full.scopeNotes),
    notations: (full.notations ?? []).map(n => n.value ?? ''),
    relationships: (full.relationships ?? []).map(r => ({ relation: r.relation ?? '', iri: r.iri ?? '' }))
  }
}

const compact = (iri) => {
  for (const [prefix, namespace] of PREFIXES) {
    if (iri.startsWith(namespace)) return prefix + iri.slice(namespace.length)
  }
  return iri
}

/** A search result as one line, as the command line prints it. */
export const formatMatch = (m) => `${m.curie}  ${m.label}  (${m.kind}${m.deprecated ? ', deprecated' : ''})`

/** A term from explain() as the text the command line prints. */
export function formatTerm (t) {
  const lines = [`${t.curie}  ${t.label}`, `  ${t.iri}`,
    `  ${t.kind} in the ${t.module} module of SSTIM ${t.release}${t.deprecated ? ', deprecated' : ''}`]
  if (t.notations.length) lines.push(`  notation: ${t.notations.join(', ')}`)
  const others = LANGUAGES.filter(l => l !== 'en' && l in t.labels).map(l => `${l}: ${t.labels[l]}`)
  if (others.length) lines.push(`  labels: ${others.join('; ')}`)
  if (t.definition) lines.push(`  definition: ${t.definition}`)
  if (t.scopeNotes.en) lines.push(`  scope: ${t.scopeNotes.en}`)
  for (const { relation, iri } of t.relationships) lines.push(`  ${relation}: ${compact(iri)}`)
  return lines.join('\n')
}
