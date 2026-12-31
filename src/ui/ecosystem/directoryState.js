// The sensory stimulation directory's filters, as a URL a visitor can share.
//
// `?modality=tactile&kind=company` reproduces a filtered view, and an entry's
// own id is its fragment (`#neosensory`), so a link to one entry survives any
// filter. Unknown values are ignored rather than trusted: a stale or edited
// link falls back to the full list instead of an empty one.

import { GITHUB_URL } from '../externalLinks.js'
import { DOMAIN_REVIEW_STATUSES } from './architecture.js'
import { DIRECTORY_ERAS, DIRECTORY_KINDS, DIRECTORY_MODALITIES } from './stakeholderDirectory.js'

const GITHUB_ISSUES_NEW = `${GITHUB_URL}/issues/new`

export const DIRECTORY_SORTS = [
  // Short: the control is labelled "Sort", and ties always fall back to name.
  { id: 'name', label: 'Name' },
  { id: 'kind', label: 'Kind' },
  { id: 'country', label: 'Country' },
]

export const EMPTY_STATE = Object.freeze({
  query: '', kind: '', modality: '', review: '', era: '', recorded: false, sort: 'name',
})

const allowed = (list) => new Set(list.map(item => item.id))
const FACETS = {
  kind: allowed(DIRECTORY_KINDS),
  modality: allowed(DIRECTORY_MODALITIES),
  review: allowed(DOMAIN_REVIEW_STATUSES),
  era: allowed(DIRECTORY_ERAS),
  sort: allowed(DIRECTORY_SORTS),
}

/** @param {string} search `location.search` */
export function readDirectoryState(search = '') {
  const params = new URLSearchParams(search)
  const pick = (name) => {
    const value = params.get(name) ?? ''
    return FACETS[name].has(value) ? value : ''
  }
  return {
    query: (params.get('q') ?? '').slice(0, 120),
    kind: pick('kind'),
    modality: pick('modality'),
    review: pick('review'),
    era: pick('era'),
    recorded: params.get('recorded') === '1',
    sort: pick('sort') || 'name',
  }
}

/** The query string for a state, empty for the unfiltered list. */
export function writeDirectoryState(state) {
  const params = new URLSearchParams()
  if (state.query.trim()) params.set('q', state.query.trim())
  for (const name of ['kind', 'modality', 'review', 'era']) if (state[name]) params.set(name, state[name])
  if (state.recorded) params.set('recorded', '1')
  if (state.sort && state.sort !== 'name') params.set('sort', state.sort)
  const text = params.toString()
  return text ? `?${text}` : ''
}

export function isFiltered(state) {
  return Boolean(state.query.trim() || state.kind || state.modality || state.review || state.era || state.recorded)
}

const fold = (text) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()

// Words of a question that say nothing about an entry.
const STOP = new Set(['and', 'or', 'the', 'of', 'for', 'with', 'in', 'on', 'to', 'by', 'from', 'at', 'an',
  'who', 'which', 'what', 'that', 'are', 'is', 'any', 'all'])

/** The words of a search, each with its singular: companies also finds company. */
function searchWords(query) {
  const words = fold(query).split(/[^\p{L}\p{N}]+/u)
    .filter(word => (word.length > 1 || /\d/.test(word)) && !STOP.has(word))
  return [...new Set(words)].map(word => {
    if (word.length > 4 && word.endsWith('ies')) return [word, `${word.slice(0, -3)}y`]
    if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return [word, word.slice(0, -1)]
    return [word]
  })
}

/** A short word must start one in the text: "bed" is not in "described". */
function holds(text, form) {
  if (form.length > 3) return text.includes(form)
  return text.split(/[^\p{L}\p{N}]+/u).some(word => word.startsWith(form))
}

const labels = (list) => new Map(list.map(item => [item.id, item.label]))
const KIND_LABELS = labels(DIRECTORY_KINDS)
const MODALITY_LABELS = labels(DIRECTORY_MODALITIES)

function entryText(entry) {
  return fold([
    entry.name, entry.summary, entry.country, KIND_LABELS.get(entry.kind),
    ...entry.modalities.map(id => MODALITY_LABELS.get(id)),
  ].filter(Boolean).join(' '))
}

/**
 * The entries a state shows. Every word of the search must be in the entry's
 * name, summary, country, kind or senses, in any order. When no entry has them
 * all, the closest are returned and `closest` is true, so the page can say so:
 * a word few entries have counts for more, as "Italy" does in "companies in
 * Italy".
 *
 * @param {Array} entries
 * @param {object} state
 * @param {(entry: object) => boolean} hasRecord whether SSTIM holds a record for it
 * @returns {{ entries: Array, closest: boolean }}
 */
export function findEntries(entries, state, hasRecord = () => false) {
  const candidates = entries.filter(entry =>
    (!state.kind || entry.kind === state.kind) &&
    (!state.modality || entry.modalities.includes(state.modality)) &&
    (!state.review || entry.review === state.review) &&
    (!state.era || entry.era === state.era) &&
    (!state.recorded || hasRecord(entry)))
  const words = searchWords(state.query)
  if (!words.length) return { entries: candidates, closest: false }

  const found = candidates.map(entry => {
    const text = entryText(entry)
    return { entry, has: words.map(forms => forms.some(form => holds(text, form))) }
  })
  const every = found.filter(item => item.has.every(Boolean))
  if (every.length) return { entries: every.map(item => item.entry), closest: false }

  const weight = words.map((_, index) =>
    Math.log((candidates.length + 1) / (found.filter(item => item.has[index]).length || 1)))
  const scored = found.map(item => ({
    entry: item.entry,
    score: weight.reduce((sum, value, index) => sum + (item.has[index] ? value : 0), 0),
  }))
  const best = Math.max(0, ...scored.map(item => item.score))
  const near = scored.filter(item => item.score > 0 && item.score >= best * 0.7).map(item => item.entry)
  return { entries: near, closest: near.length > 0 }
}

export function sortEntries(entries, sort = 'name') {
  const kindOrder = new Map(DIRECTORY_KINDS.map((kind, index) => [kind.id, index]))
  const byName = (a, b) => a.name.localeCompare(b.name)
  const sorted = [...entries]
  if (sort === 'kind') return sorted.sort((a, b) => (kindOrder.get(a.kind) - kindOrder.get(b.kind)) || byName(a, b))
  if (sort === 'country') {
    // Entries with no country go last, not first.
    return sorted.sort((a, b) =>
      (a.country ?? '￿').localeCompare(b.country ?? '￿') || byName(a, b))
  }
  return sorted.sort(byName)
}

/** A public GitHub issue draft. Nothing is sent: the visitor reviews it first. */
export function issueDraftUrl(title, body) {
  return `${GITHUB_ISSUES_NEW}?${new URLSearchParams({ title, body })}`
}

export function correctionUrl(entry, entryUrl) {
  return issueDraftUrl(`Directory entry: ${entry.name}`, [
    `Entry: ${entry.name} (${entryUrl})`,
    '## What should change?',
    'Correct, update or remove, and how.',
    '## Public source for the change',
    'A page anyone can open.',
    '## Your relationship to this entry (optional)',
    'For example: I work for this company, or I am the researcher listed.',
  ].join('\n\n'))
}

export const PROPOSAL_URL = issueDraftUrl('Directory entry: proposed addition', [
  '## Name',
  '## Kind',
  'Company, product, laboratory, person, society, standard or project.',
  '## Country',
  '## Senses or fields',
  'For example: auditory, visual, tactile, electrical stimulation.',
  '## One sentence on what it does, as its own public page states it',
  '## Public source',
  'A page anyone can open. Only public professional facts are listed, never contact details.',
  '## Your relationship to it (optional)',
].join('\n\n'))

export const PROFILE_REQUEST_URL = issueDraftUrl('Product profile: ', [
  'Use this to ask for a product profile like the worked example at /ecosystem/showcase/. Answer in your own words; links are better than long text.',
  '## Product name and organization',
  '## Official website',
  '## What it does, in one sentence from your own site',
  '## Senses it uses',
  'For example: sound, light, touch.',
  '## Techniques, in your own words',
  'For example: binaural beats, 40 Hz light flicker, vibration patterns. We map each one to SSTIM terms and show you the mapping.',
  '## Platforms or devices',
  '## Public documentation pages',
  '## AI access, if any',
  'For example: an llms.txt file or an MCP server you operate.',
  '## Who reviews the profile on your side',
  'We send the exact text for review before anything is published. Nothing is published without it.',
].join('\n\n'))
