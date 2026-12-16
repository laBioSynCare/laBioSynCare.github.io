import { describe, expect, it } from 'vitest'
import {
  correctionUrl,
  EMPTY_STATE,
  filterEntries,
  isFiltered,
  PROFILE_REQUEST_URL,
  PROPOSAL_URL,
  readDirectoryState,
  sortEntries,
  writeDirectoryState,
} from './directoryState.js'
import { STAKEHOLDERS } from './stakeholderDirectory.js'

const entry = (id, fields) => ({ id, name: id, summary: '', kind: 'company', modalities: ['auditory'], review: 'reviewed', era: 'active', ...fields })

describe('directory state in the URL', () => {
  it('round-trips a filtered view through its query string', () => {
    const state = { ...EMPTY_STATE, query: 'flicker', kind: 'company', modality: 'visual', recorded: true, sort: 'country' }
    const search = writeDirectoryState(state)
    expect(search).toMatch(/^\?/)
    expect(readDirectoryState(search)).toEqual(state)
  })

  it('writes nothing for the unfiltered list', () => {
    expect(writeDirectoryState(EMPTY_STATE)).toBe('')
    expect(isFiltered(EMPTY_STATE)).toBe(false)
    expect(readDirectoryState('')).toEqual(EMPTY_STATE)
  })

  it('ignores values it does not know rather than showing an empty list', () => {
    const state = readDirectoryState('?kind=spaceship&modality=telepathy&sort=random&recorded=yes')
    expect(state).toEqual(EMPTY_STATE)
  })

  it('caps a pasted search', () => {
    expect(readDirectoryState(`?q=${'a'.repeat(500)}`).query).toHaveLength(120)
  })
})

describe('filtering and sorting', () => {
  const entries = [
    entry('beta', { country: 'Italy', kind: 'laboratory', modalities: ['visual'] }),
    entry('alpha', { country: 'Brazil', summary: 'Tactile vests' }),
    entry('gamma', { kind: 'product' }),
  ]

  it('combines facets, search and the record filter', () => {
    const ids = (state, hasRecord) => filterEntries(entries, { ...EMPTY_STATE, ...state }, hasRecord).map(item => item.id)
    expect(ids({ kind: 'company' })).toEqual(['alpha'])
    expect(ids({ modality: 'visual' })).toEqual(['beta'])
    expect(ids({ query: 'TACTILE' })).toEqual(['alpha'])
    expect(ids({ query: 'brazil' })).toEqual(['alpha'])
    expect(ids({ recorded: true }, item => item.id === 'gamma')).toEqual(['gamma'])
    expect(ids({ recorded: true })).toEqual([])
  })

  it('sorts by name, kind or country, entries without a country last', () => {
    expect(sortEntries(entries).map(item => item.id)).toEqual(['alpha', 'beta', 'gamma'])
    expect(sortEntries(entries, 'country').map(item => item.id)).toEqual(['alpha', 'beta', 'gamma'])
    const kinds = sortEntries(entries, 'kind').map(item => item.kind)
    expect(kinds.indexOf('company')).toBeLessThan(kinds.indexOf('laboratory'))
  })

  it('gives every real entry the same treatment whatever it is', () => {
    // No entry is ranked by anything but the visitor's chosen order (§5.3 of
    // the showcase brief): the default order is alphabetical for all.
    const sorted = sortEntries(STAKEHOLDERS)
    for (let index = 1; index < sorted.length; index += 1) {
      expect(sorted[index - 1].name.localeCompare(sorted[index].name)).toBeLessThanOrEqual(0)
    }
  })
})

describe('contribution drafts', () => {
  it('open a prefilled public issue and send nothing', () => {
    for (const url of [PROPOSAL_URL, PROFILE_REQUEST_URL, correctionUrl(entry('alpha'), 'https://example.org/#alpha')]) {
      const parsed = new URL(url)
      expect(parsed.pathname).toMatch(/\/issues\/new$/)
      expect(parsed.searchParams.get('title')).toBeTruthy()
      expect(parsed.searchParams.get('body')).toBeTruthy()
    }
    expect(new URL(correctionUrl(entry('alpha'), 'https://example.org/#alpha')).searchParams.get('body')).toContain('https://example.org/#alpha')
  })
})
