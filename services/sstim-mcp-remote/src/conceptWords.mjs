// A second, word-by-word pass for sstim_search_concepts.
//
// The pinned @sstim/mcp client matches the whole phrase: "vibroacoustic therapy"
// finds its term and "vibroacoustic therapy device" finds nothing. Assistants
// send the second kind. In December 2026, 45 of the 184 counted searches
// returned nothing (/usage, searchMatches).
//
// A phrase that matches is answered exactly as before, field for field. Only
// when it matches nothing are its words looked up in the same frozen release,
// and the answer then says so: which words each term matched, which words no
// term has, and that the terms may not be what was asked for. A near match must
// never read as SSTIM's word for something it does not name.

import { DEFAULT_API_BASE } from '@sstim/mcp/client'
import { queryTokens } from './directory.mjs'

const MAX_BYTES = 6_000_000
const VERSION = /^\d+\.\d+\.\d+$/
const UNITS = /(\d)(k?hz|ms|db|nm|lux)\b/gi

const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

// Words that say what field a question is in, not which term it wants. They
// still count, but no term is returned for matching only these: "music therapy"
// must not answer with every therapy.
const GENERIC = new Set(['therapy', 'treatment', 'stimulation', 'sensory', 'device', 'technology',
  'system', 'app', 'exercise', 'session', 'effect', 'study', 'research',
  'hz', 'khz', 'db', 'ms', 'nm', 'lux'])

/** "flickering" and "flicker" are one word here; "timing" stays whole. */
function stem(token) {
  if (token === 'stimuli' || token === 'stimulu') return 'stimulus'
  return token.endsWith('ing') && token.length >= 8 ? token.slice(0, -3) : token
}

/**
 * The words of a query as [as typed, as matched]: "40hz" is two words, plurals
 * and function words are reduced as directory search reduces them.
 */
export function conceptWords(query) {
  const found = new Map()
  for (const typed of String(query).replace(UNITS, '$1 $2').split(/[^\p{L}\p{M}\p{N}]+/u)) {
    const [token] = queryTokens(typed)
    if (token && !found.has(stem(token))) found.set(stem(token), typed.toLowerCase())
  }
  return [...found].map(([token, typed]) => [typed, token])
}

const words = (text) => String(text ?? '')
  .replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(UNITS, '$1 $2')
  .normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean)

// A number must be the whole word: 40 is not 400. A word may be the start of a
// longer one, so "flicker" finds "flickering"; three letters are too few for
// that, or "red" would find "reduced", so they take only an ending.
const has = (list, token) => list.some(word => word === token ||
  (token.length === 3 && (word === token + 's' || word === token + 'ing')) ||
  (token.length > 3 && !/^\d+$/.test(token) && word.startsWith(token)))

/** Rank a catalog's terms by the words they share with the query. */
export function rankByWords(query, terms, { kind, includeDeprecated = false } = {}) {
  const asked = conceptWords(query)
  const entries = terms
    .filter(entry => (!kind || entry.kind === kind) && (includeDeprecated || !entry.deprecated))
    .map(entry => {
      const name = words([entry.label, ...(entry.alternativeLabels ?? []).map(x => x.value),
        ...(entry.notations ?? []).map(x => x.value),
        String(entry.curie ?? '').split(':').at(-1)].join(' '))
      const definition = words(entry.definition)
      const inName = asked.filter(([, token]) => has(name, token))
      return { entry, inName, matched: asked.filter(word => inName.includes(word) || has(definition, word[1])) }
    })
  // A word few terms use says more about what was asked than a common one.
  const weight = new Map(asked.map(word => {
    const n = entries.filter(item => item.matched.includes(word)).length
    return [word, n ? Math.log(1 + entries.length / n) * (GENERIC.has(word[1]) ? 0.25 : 1) : 0]
  }))
  const sum = list => list.reduce((total, word) => total + weight.get(word), 0)
  // At least half of the telling words must match, or half of all if none is.
  const telling = asked.filter(([, token]) => !GENERIC.has(token))
  const needed = telling.length ? telling : asked
  const hits = entries
    .filter(({ matched }) => {
      const n = needed.filter(word => matched.includes(word)).length
      return n > 0 && n * 2 >= needed.length
    })
    .map(item => ({
      entry: item.entry,
      matched: item.matched.map(([typed]) => typed),
      // A word in the name counts three times one in the definition: a term that
      // names the thing comes before one that mentions it. Having more of the
      // words lifts a term, by up to double.
      score: (sum(item.matched) + 2 * sum(item.inName)) * (1 + item.matched.length / asked.length),
    }))
  hits.sort((a, b) => b.score - a.score ||
    byCodePoint(a.entry.label.toLowerCase(), b.entry.label.toLowerCase()) ||
    byCodePoint(a.entry.iri, b.entry.iri))
  return { hits, wordsNotFound: asked.filter(word => weight.get(word) === 0).map(([typed]) => typed) }
}

/** Wrap a concept client so that a phrase nothing matches is tried word by word. */
export function withWordSearch(client, {
  apiBase = DEFAULT_API_BASE, fetchImpl = globalThis.fetch, timeoutMs = 10000,
} = {}) {
  const catalogs = new Map() // Released catalogs are frozen: kept while the function lives.

  function terms(release) {
    if (!VERSION.test(release)) throw new Error('Unsupported SSTIM release: ' + release)
    if (!catalogs.has(release)) {
      const work = (async () => {
        const response = await fetchImpl(new URL('releases/' + release + '/index.json', apiBase), {
          signal: AbortSignal.timeout(timeoutMs), headers: { Accept: 'application/json' },
        })
        if (!response.ok) throw new Error('SSTIM API returned HTTP ' + response.status)
        const text = await response.text()
        if (text.length > MAX_BYTES) throw new Error('SSTIM API response exceeds size limit')
        const data = JSON.parse(text)
        if (data?.release !== release || !Array.isArray(data.terms)) throw new Error('Invalid SSTIM concept catalog')
        return data.terms
      })()
      catalogs.set(release, work)
      work.catch(() => catalogs.delete(release))
    }
    return catalogs.get(release)
  }

  async function searchConcepts(args = {}) {
    const phrase = await client.searchConcepts(args)
    if (phrase.totalMatches !== 0) return phrase
    let ranked
    try {
      ranked = rankByWords(args.query, await terms(phrase.release), args)
    } catch {
      return phrase // The phrase search answered; a failed second pass must not lose that.
    }
    const { hits, wordsNotFound } = ranked
    if (!hits.length) return phrase
    return {
      ...phrase,
      totalMatches: hits.length,
      matched: 'words, not the whole phrase',
      ...(wordsNotFound.length ? { wordsNotFound } : {}),
      notice: 'No SSTIM term contains this whole phrase. These terms share words with it, closest first. Read the definition before using one; if none fits, say that SSTIM has no term for it in this release.',
      results: hits.slice(0, args.limit ?? 10).map(({ entry, matched }) => ({
        iri: entry.iri, curie: entry.curie, label: entry.label,
        kind: entry.kind, module: entry.module, deprecated: entry.deprecated,
        ...(entry.definition ? { definition: entry.definition } : {}),
        matchedWords: matched,
        detailUrl: new URL('releases/' + phrase.release + '/' + entry.path, apiBase).href,
      })),
    }
  }

  return { ...client, searchConcepts }
}
