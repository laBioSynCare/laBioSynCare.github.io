// The sensory stimulation directory as one JSON document, for software.
//
// Written at build to ecosystem/directory/index.json beside the page, by
// scripts/gen-directory-feed.mjs. It carries what the page shows and nothing
// more: the listing (ADR 0062) and, for an entry with a committed
// implementation record, that record's identity facts and its profile page
// (ADR 0075). Records the directory does not list are included too, marked
// `listed: false`, so a reader of the feed sees every record SSTIM holds.
//
// What it must never become: a ranking, an endorsement or a statement of what a
// product delivers. Entries are in name order; nothing is boosted; the owner's
// own claims (productProfiles.js) stay on the profile page, where they are
// quoted and dated, and out of this feed.
//
// Pure: data in, plain object out.

import { DOMAIN_REVIEW_STATUSES } from './architecture.js'
import {
  DIRECTORY_ERAS,
  DIRECTORY_KINDS,
  DIRECTORY_MODALITIES,
  DIRECTORY_REVIEWED,
  STAKEHOLDERS,
} from './stakeholderDirectory.js'

export const DIRECTORY_FEED_MODEL = 'sstim-ecosystem-directory-v1'
export const DIRECTORY_FEED_PATH = 'ecosystem/directory/index.json'

export const DIRECTORY_FEED_NOTICE = [
  'A listing of the sensory stimulation field, not a set of SSTIM records. An entry says only that its subject is relevant to the field, from the public source it links.',
  'Listing is not endorsement, certification or conformance, and implies no W3C endorsement. There is no ranking and no paid placement: entries are in name order.',
  'A `record` is a committed SSTIM implementation record, validated against SSTIM\'s shapes. It identifies the product; it does not state which techniques the product delivers or how well it works.',
]

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) ||
  a.id.localeCompare(b.id, 'en')

function recordSummary(record, siteRoot) {
  return {
    iri: record.iri,
    label: record.label,
    description: record.description,
    profile: `${siteRoot}implementation/${record.path}/`,
    website: record.website,
    operatingSystems: record.operatingSystems,
    partOf: record.partOf,
  }
}

/**
 * @param {object} options
 * @param {Array} options.records  parseImplementationRecords() output
 * @param {string} options.siteRoot  the application root, ending in `/`
 *   (absolute in a deployed build, mount-relative otherwise)
 * @param {Array} [options.entries]  defaults to the committed directory
 */
export function buildDirectoryFeed({ records, siteRoot, entries = STAKEHOLDERS }) {
  if (typeof siteRoot !== 'string' || !siteRoot.endsWith('/')) {
    throw new Error('siteRoot must end in /')
  }
  const page = `${siteRoot}ecosystem/directory/`
  const recordByIri = new Map(records.map(record => [record.iri, record]))
  const listedRecords = new Set()

  const items = entries.map(entry => {
    let record = null
    if (entry.implementation) {
      const found = recordByIri.get(entry.implementation)
      if (!found) throw new Error(`${entry.id}: no committed implementation record ${entry.implementation}`)
      listedRecords.add(found.iri)
      record = recordSummary(found, siteRoot)
    }
    return {
      id: entry.id,
      name: entry.name,
      listed: true,
      kind: entry.kind,
      country: entry.country ?? null,
      modalities: entry.modalities,
      review: entry.review,
      era: entry.era,
      summary: entry.summary,
      source: entry.url,
      entry: `${page}#${entry.id}`,
      record,
    }
  })
  for (const found of records) {
    if (listedRecords.has(found.iri)) continue
    items.push({
      id: `record:${found.path}`,
      name: found.label ?? found.path,
      listed: false,
      kind: null,
      country: null,
      modalities: [],
      review: null,
      era: null,
      summary: found.description,
      source: found.website,
      entry: null,
      record: recordSummary(found, siteRoot),
    })
  }
  items.sort(byName)

  return {
    model: DIRECTORY_FEED_MODEL,
    title: 'SSTIM sensory stimulation directory',
    page,
    // How an organization or product is listed, corrected or recorded.
    participate: `${siteRoot}ecosystem/integration/#process`,
    listingChecked: DIRECTORY_REVIEWED,
    notice: DIRECTORY_FEED_NOTICE,
    vocabulary: {
      kinds: DIRECTORY_KINDS,
      modalities: DIRECTORY_MODALITIES,
      reviews: DOMAIN_REVIEW_STATUSES.map(({ id, label, description }) => ({ id, label, description })),
      eras: DIRECTORY_ERAS,
    },
    counts: {
      listed: entries.length,
      records: records.length,
      listedWithRecord: listedRecords.size,
    },
    items,
  }
}
