import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { resolveSiteRoot } from '../../../scripts/gen-directory-feed.mjs'
import { BIOSYNCARE_IRI } from '../../rdf/namespaces.js'
import { buildDirectoryFeed, DIRECTORY_FEED_MODEL } from './directoryFeed.js'
import { parseImplementationRecords } from './implementationRecords.js'
import { STAKEHOLDERS } from './stakeholderDirectory.js'

const records = parseImplementationRecords(readFileSync(
  resolve('static/ontology/instances/implementations/implementations.ttl'), 'utf8'))
const SITE = 'https://w3c-cg.github.io/sstim/'
const feed = buildDirectoryFeed({ records, siteRoot: SITE })

describe('directory feed', () => {
  test('carries every directory entry and every record, once each', () => {
    expect(feed.model).toBe(DIRECTORY_FEED_MODEL)
    expect(feed.counts.listed).toBe(STAKEHOLDERS.length)
    expect(feed.counts.records).toBe(records.length)
    expect(feed.items.filter(item => item.listed)).toHaveLength(STAKEHOLDERS.length)
    const recorded = feed.items.filter(item => item.record).map(item => item.record.iri)
    expect(recorded.sort()).toEqual(records.map(record => record.iri).sort())
    expect(new Set(feed.items.map(item => item.id)).size).toBe(feed.items.length)
  })

  test('is in name order, with nothing boosted', () => {
    const names = feed.items.map(item => item.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })))
    // No field that could read as a rank, score, rating or offer.
    const keys = new Set(feed.items.flatMap(item => Object.keys(item)))
    for (const key of ['rank', 'score', 'rating', 'featured', 'sponsored', 'price', 'offers']) {
      expect(keys.has(key), key).toBe(false)
    }
  })

  test('links a listed product to its record and profile page', () => {
    const biosyncare = feed.items.find(item => item.id === 'biosyncare')
    expect(biosyncare.listed).toBe(true)
    expect(biosyncare.entry).toBe(`${SITE}ecosystem/directory/#biosyncare`)
    expect(feed.participate).toBe(`${SITE}ecosystem/integration/#process`)
    expect(biosyncare.record.iri).toBe(BIOSYNCARE_IRI.value)
    expect(biosyncare.record.profile).toBe(`${SITE}implementation/biosyncare/`)
  })

  test('marks records the directory does not list', () => {
    const unlisted = feed.items.filter(item => !item.listed)
    expect(unlisted.length).toBe(records.length - feed.counts.listedWithRecord)
    for (const item of unlisted) {
      expect(item.entry).toBeNull()
      expect(item.record.profile).toMatch(/^https:\/\/w3c-cg\.github\.io\/sstim\/implementation\/.+\/$/)
    }
  })

  test('carries the record layer only, never the owner\'s quoted claims', () => {
    const text = JSON.stringify(feed)
    for (const owner of ['reported', 'exampleOutputs', 'mappings', 'quote']) {
      expect(text.includes(`"${owner}"`), owner).toBe(false)
    }
    expect(feed.notice.join(' ')).toMatch(/not endorsement/)
    expect(feed.notice.join(' ')).toMatch(/does not state which techniques/)
  })

  test('refuses an entry whose record is not committed', () => {
    const entries = [{ ...STAKEHOLDERS[0], implementation: 'https://w3id.org/sstim/implementation/absent' }]
    expect(() => buildDirectoryFeed({ records, siteRoot: SITE, entries })).toThrow(/no committed implementation record/)
  })
})

describe('feed site root', () => {
  test('prefers the canonical base, then the origin and mount, then the mount alone', () => {
    expect(resolveSiteRoot({ SSTIM_CANONICAL_BASE: SITE, SSTIM_BASE_PATH: '/sstim' })).toBe(SITE)
    expect(resolveSiteRoot({ SSTIM_SITE_ORIGIN: 'https://example.org', SSTIM_BASE_PATH: '/sstim' }))
      .toBe('https://example.org/sstim/')
    expect(resolveSiteRoot({ SSTIM_BASE_PATH: '/sstim' })).toBe('/sstim/')
    expect(resolveSiteRoot({})).toBe('/')
  })
})
