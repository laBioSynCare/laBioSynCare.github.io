// Read-only search over SSTIM's published sensory stimulation directory.
//
// Source: the JSON the Workbench build writes beside its directory page,
// model sstim-ecosystem-directory-v1 (src/ui/ecosystem/directoryFeed.js in the
// repository). Unlike the Concept Reference API it is not frozen per release:
// it follows the committed directory and implementation records, so it is
// cached for minutes, not forever.
//
// Ordering is by how well an item matches, then by name. Nothing else moves an
// item up: not having a record, not being a product, not who maintains it.

export const DEFAULT_DIRECTORY_URL = 'https://w3c-cg.github.io/sstim/ecosystem/directory/index.json'
const MODEL = 'sstim-ecosystem-directory-v1'
const CACHE_MS = 10 * 60 * 1000
const MAX_BYTES = 2_000_000

const fold = (value) => String(value ?? '')
  .normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()

// Words an assistant's question carries that say nothing about an entry.
const STOP = new Set(['and', 'or', 'the', 'of', 'for', 'with', 'in', 'on', 'to', 'by', 'from', 'at',
  'who', 'which', 'what', 'that', 'are', 'is', 'do', 'does', 'any', 'all', 'use', 'uses', 'using',
  'work', 'works', 'working', 'sstim', 'directory'])

/** A plural reduced to the form an entry's text contains: companies, devices. */
function singular(token) {
  if (token.length > 4 && token.endsWith('ies')) return token.slice(0, -3) + 'y'
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1)
  return token
}

/**
 * Query words: letters or digits, folded and singular; single letters and
 * function words dropped, digits kept.
 */
export function queryTokens(query) {
  return [...new Set(fold(query).split(/[^\p{L}\p{N}]+/u)
    .filter(token => (token.length > 1 || /\d/.test(token)) && !STOP.has(token))
    .map(singular))]
}

/**
 * Whether folded text holds a query word. A short word must start one there:
 * inside a word, "bed" is found in "described" and "40" in "140".
 */
function holds(text, token) {
  if (token.length > 3) return text.includes(token)
  for (let at = text.indexOf(token); at !== -1; at = text.indexOf(token, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) return true
  }
  return false
}

function directoryUrl(value) {
  const url = new URL(value)
  if (url.search || url.hash || url.username || url.password) {
    throw new Error('Directory URL cannot contain credentials, query or fragment')
  }
  if (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))) {
    throw new Error('Directory URL must use HTTPS (HTTP allowed on loopback for tests)')
  }
  return url
}

function validFeed(data) {
  return data?.model === MODEL && Array.isArray(data.items) && Array.isArray(data.notice) &&
    Array.isArray(data.vocabulary?.kinds) && Array.isArray(data.vocabulary?.modalities)
}

export function createDirectoryClient({
  url = DEFAULT_DIRECTORY_URL,
  fetchImpl = globalThis.fetch,
  timeoutMs = 10000,
  now = () => Date.now(),
} = {}) {
  const target = directoryUrl(url)
  if (typeof fetchImpl !== 'function') throw new TypeError('fetch implementation is required')
  let cached = null

  async function load() {
    if (cached && now() - cached.at < CACHE_MS) return cached.work
    const work = (async () => {
      const response = await fetchImpl(target, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('SSTIM directory returned HTTP ' + response.status)
      if (Number(response.headers?.get?.('content-length') ?? 0) > MAX_BYTES) {
        throw new Error('SSTIM directory exceeds size limit')
      }
      const text = await response.text()
      if (text.length > MAX_BYTES) throw new Error('SSTIM directory exceeds size limit')
      const data = JSON.parse(text)
      if (!validFeed(data)) throw new Error('Invalid SSTIM directory document')
      return data
    })()
    cached = { at: now(), work }
    try { return await work } catch (error) {
      cached = null
      throw error
    }
  }

  async function searchDirectory({
    query, kind, modality, withRecord = false, limit = 10,
  } = {}) {
    if (query !== undefined && (typeof query !== 'string' || query.length > 160)) {
      throw new Error('query must be a string of up to 160 characters')
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
      throw new Error('limit must be an integer between 1 and 20')
    }
    const feed = await load()
    const { kinds, modalities, reviews = [], eras = [] } = feed.vocabulary
    const label = (list, id) => list.find(entry => entry.id === id)?.label ?? null
    if (kind !== undefined && !kinds.some(entry => entry.id === kind)) {
      throw new Error('Unknown kind. Use one of: ' + kinds.map(entry => entry.id).join(', '))
    }
    if (modality !== undefined && !modalities.some(entry => entry.id === modality)) {
      throw new Error('Unknown modality. Use one of: ' + modalities.map(entry => entry.id).join(', '))
    }
    const tokens = queryTokens(query ?? '')
    if (query?.trim() && !tokens.length) throw new Error('query must contain a word of two or more characters, or a number')

    // Every word must match. When no item matches them all, items matching
    // some are returned instead, most words first, and the answer says so.
    const scored = []
    for (const item of feed.items) {
      if (kind !== undefined && item.kind !== kind) continue
      if (modality !== undefined && !item.modalities?.includes(modality)) continue
      if (withRecord && !item.record) continue
      const name = fold(item.name + ' ' + (item.record?.label ?? ''))
      const rest = fold([
        item.summary, label(kinds, item.kind), item.country,
        ...(item.modalities ?? []).map(id => label(modalities, id)),
        item.record?.description, ...(item.record?.operatingSystems ?? []),
      ].filter(Boolean).join(' '))
      let score = 0
      let hits = 0
      for (const token of tokens) {
        if (holds(name, token)) { score += 3; hits++ } else if (holds(rest, token)) { score += 1; hits++ }
      }
      scored.push({ item, score, hits })
    }
    const every = scored.filter(entry => entry.hits === tokens.length)
    const partial = !every.length && tokens.length > 1
    const matches = partial ? scored.filter(entry => entry.hits > 0) : every
    matches.sort((a, b) => b.hits - a.hits || b.score - a.score ||
      a.item.name.localeCompare(b.item.name, 'en', { sensitivity: 'base' }))

    return {
      total: matches.length,
      returned: Math.min(limit, matches.length),
      matched: !tokens.length ? 'no words given' : partial ? 'some of the words' : 'every word',
      order: !tokens.length ? 'name' : partial
        ? 'words matched, then match strength, then name'
        : 'match strength, then name',
      items: matches.slice(0, limit).map(({ item }) => ({
        name: item.name,
        listed: item.listed,
        kind: label(kinds, item.kind),
        country: item.country,
        modalities: (item.modalities ?? []).map(id => label(modalities, id)),
        review: label(reviews, item.review),
        era: label(eras, item.era),
        summary: item.summary,
        source: item.source,
        entry: item.entry,
        record: item.record,
      })),
      directory: feed.page,
      // Feeds written before 2026-12-17 lack the field; the page sits beside it.
      participate: feed.participate ?? new URL('../integration/#process', feed.page).href,
      listingChecked: feed.listingChecked,
      notice: feed.notice,
      source: target.href,
    }
  }

  return { searchDirectory }
}
