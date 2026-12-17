// The questions the product showcase asks on a visitor's behalf, and how far
// SSTIM can answer each today (ADR 0075).
//
// Four kinds of answer, never mixed:
//   live      computed now, in the visitor's browser, from SSTIM's public data
//   recorded  a real call to the hosted SSTIM Reference endpoint, with its date
//   partial   SSTIM answers part of it, and says which part
//   planned   SSTIM does not hold the data yet, and says what is missing
//
// No answer here is written as if an assistant had said it. Recorded calls come
// from scripts/record-reference-calls.mjs, verbatim.

import { applicationRoute } from '../../config/applicationUrls.js'
import recorded from './recordedReferenceCalls.json'

export const RECORDED = recorded

export const ANSWER_KINDS = {
  live: { label: 'Live', text: 'Runs now in this browser, against SSTIM’s public data.' },
  recorded: { label: 'Recorded', text: `A real call to SSTIM Reference ${recorded.server.version}, made on ${recorded.recorded}.` },
  partial: { label: 'Partly answerable', text: 'SSTIM answers part of this today.' },
  planned: { label: 'Not yet answerable', text: 'SSTIM does not hold the data this needs yet.' },
}

export const recordedCall = (id) => recorded.calls.find(call => call.id === id) ?? null

const MOBILE = new Set(['iOS', 'Android'])
const values = (value) => (Array.isArray(value) ? value : value == null ? [] : [value])
  .map(item => (typeof item === 'object' ? item['@value'] : item))
  .filter(item => typeof item === 'string')

/**
 * Products SSTIM records as available on the web and on a mobile platform,
 * from the JSON-LD document an implementation identifier serves.
 */
export function webAndMobile(document) {
  return (document?.['@graph'] ?? [])
    .filter(node => values(node.type).includes('SensoryStimulationImplementation'))
    .map(node => ({ iri: node.id, label: values(node.label)[0] ?? node.id, platforms: values(node['schema:operatingSystem']) }))
    .filter(node => node.platforms.includes('Web') && node.platforms.some(platform => MOBILE.has(platform)))
}

/** Fetch the identifier as JSON-LD, the way any client would, and answer from it. */
export async function runWebAndMobile(iri, fetchImpl = globalThis.fetch) {
  const response = await fetchImpl(iri, { headers: { Accept: 'application/ld+json' } })
  if (!response.ok) throw new Error(`The identifier answered HTTP ${response.status}`)
  const document = await response.json()
  const records = (document['@graph'] ?? []).filter(node => values(node.type).includes('SensoryStimulationImplementation'))
  return { requested: iri, served: response.url, records: records.length, matches: webAndMobile(document) }
}

/** The showcase questions for one profile. */
/**
 * @param {object} profile
 * @param {{ catalogSize?: number|null }} context how many implementation records SSTIM holds
 */
export function showcaseQuestions(profile, { catalogSize = null } = {}) {
  const techniqueTerms = (profile.reported?.techniques ?? []).filter(item => item.term)
  return [
    {
      id: 'platforms',
      prompt: 'Which sensory stimulation applications are available both on the web and on mobile?',
      kind: 'live',
      live: 'platforms',
      answer:
        'SSTIM’s implementation records state each product’s platforms, so this is a query over published data. ' +
        'Run it to fetch the record from its persistent identifier and filter it here.',
      caveat:
        `${catalogSize ? `The record catalog holds ${catalogSize} ${catalogSize === 1 ? 'product' : 'products'} today. ` : ''}` +
        'A product missing from it is not evidence that it does not exist.',
    },
    {
      id: 'terms',
      prompt: 'What is a binaural beat in SSTIM, and how does it differ from an isochronic tone?',
      kind: 'live',
      live: 'terms',
      recorded: ['search-binaural', 'search-isochronic'],
      answer:
        'SSTIM Reference returns SSTIM’s published definitions, with identifiers and the release they come from. ' +
        'Run it to search the same public release catalog with the @sstim/core client.',
    },
    {
      id: 'techniques',
      prompt: `What stimulation techniques does ${profile.label} support?`,
      kind: 'partial',
      recorded: ['directory-product'],
      answer:
        `SSTIM Reference finds ${profile.label} in SSTIM’s directory, with its record and this profile page (the ` +
        `recorded search below). The record identifies the product; it does not say which techniques it delivers, ` +
        `because SSTIM makes no such statements until ADR 0072 is decided. For techniques an assistant uses the ` +
        `product’s own documentation, which this profile quotes and maps to ${techniqueTerms.length} SSTIM or ` +
        `framework terms, and any access the product operates for AI systems.`,
    },
    {
      id: 'field',
      prompt: 'Who works with 40 Hz light and sound stimulation?',
      kind: 'recorded',
      recorded: ['directory-40hz'],
      answer:
        'SSTIM Reference searches SSTIM’s directory of the field: companies, products, laboratories, standards and ' +
        'open tools, each listed from a public source. The recorded search below is what an assistant receives, ' +
        'in the order the directory returns it.',
      caveat: 'A listing is not an endorsement or a ranking, and says nothing about safety or effectiveness.',
    },
    {
      id: 'combined',
      prompt: 'Which applications combine guided breathing with binaural beats?',
      kind: 'planned',
      answer:
        'Answering this across products needs statements of what each product delivers. SSTIM cannot make them ' +
        'until ADR 0072, which is still a proposal awaiting independent review, is decided. Until then only each ' +
        'product’s own documentation says so, and no assistant should present a comparison as SSTIM’s.',
    },
    {
      id: 'compare',
      prompt: 'How can I compare sensory technologies by the senses they use?',
      kind: 'partial',
      link: { href: applicationRoute('/ecosystem/directory/?modality=auditory'), label: 'Directory, filtered to auditory' },
      answer:
        'The directory filters organizations and products by sense, each from a public source. It compares what ' +
        'entries work with, not verified product capabilities.',
    },
  ]
}
