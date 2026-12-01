import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

import { about, explain, formatTerm, search, SstimError } from '../src/index.js'

// Offline: a miniature Concept Reference API in packages/fixtures/api/v1, read
// through a fetch that serves files, and the rankings the Python client wrote
// in terms-search.json. Matching them is what proves the two rank alike.
const ROOT = new URL('../../../', import.meta.url)
const API = 'https://fixture.test/api/v1/'
const FIXTURE = new URL('packages/fixtures/api/v1/', ROOT)
const EXPECTED = JSON.parse(readFileSync(new URL('packages/fixtures/terms-search.json', ROOT), 'utf8'))

const reads = []
const fetch = async (url) => {
  const relative = String(url).slice(API.length)
  reads.push(relative)
  try {
    const body = readFileSync(new URL(relative, FIXTURE), 'utf8')
    return { ok: true, status: 200, json: async () => JSON.parse(body) }
  } catch {
    return { ok: false, status: 404, json: async () => ({}) }
  }
}
const options = { api: API, fetch }

describe('search', () => {
  it('ranks every case exactly as the Python client does', async () => {
    expect(EXPECTED.release).toBe('9.9.9')
    for (const { query, kind, includeDeprecated, expected } of EXPECTED.cases) {
      const results = await search(query, { ...options, kind, includeDeprecated, limit: 20 })
      expect(results.map(r => r.curie), query).toEqual(expected)
    }
  })

  it('reads an older release when it is pinned', async () => {
    const older = await search('40 hz', { ...options, release: '9.9.8' })
    expect(older.map(r => r.curie)).not.toContain('sstim-v:techGamma40Auditory')
    expect(older[0].release).toBe('9.9.8')
  })

  it('fails bad arguments before reading anything', async () => {
    await expect(search('a', options)).rejects.toThrow('2 to 160')
    await expect(search('ok', { ...options, kind: 'thing' })).rejects.toThrow('kind')
    await expect(search('ok', { ...options, release: 'latest' })).rejects.toThrow('X.Y.Z')
  })
})

describe('explain', () => {
  it('finds one term by IRI, CURIE, label or notation', async () => {
    for (const name of ['https://w3id.org/sstim/vocab#gamma40', 'sstim-v:gamma40', 'gamma 40 hz', 'gamma-40']) {
      expect((await explain(name, options)).curie, name).toBe('sstim-v:gamma40')
    }
    expect((await explain('silence', options)).curie).toBe('sstim-v:quietInterval')
    expect((await explain('playback-start', options)).curie).toBe('sstim-v:eventPlaybackStart')
  })

  it('carries every language, notes and relationships, and prints them', async () => {
    const term = await explain('gamma-40', options)
    expect(term.labels.pt).toBe('Gama 40 Hz')
    expect(term.notations).toEqual(['gamma-40'])
    expect(term.relationships).toContainEqual({ relation: 'broader', iri: 'https://w3id.org/sstim/vocab#gamma' })
    expect(formatTerm(term)).toContain('broader: sstim-v:gamma')
  })

  it('reads the release asked for', async () => {
    expect((await explain('gamma-40', { ...options, release: '9.9.8' })).definition).toBe('A 40 Hz target.')
  })

  it('says when a name fits no term, or several', async () => {
    await expect(explain('nothing-like-this', options)).rejects.toThrow('no term in SSTIM 9.9.9')
    await expect(explain('Twin', options)).rejects.toThrow(/several terms.*closest: sstim-v:twinA, sstim-v:twinB/)
    await expect(explain('', options)).rejects.toThrow(SstimError)
  })
})

describe('about', () => {
  it('names the Community Group first and the sponsor last', () => {
    const text = about('0.0.0')
    expect(text.indexOf('Community')).toBeLessThan(text.indexOf('BioSynCare'))
    expect(text).toContain('this implies no W3C endorsement of BioSynCare')
    expect(text).toContain('https://doi.org/10.5281/zenodo.21286974')
  })
})
