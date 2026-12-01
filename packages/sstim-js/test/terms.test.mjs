import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'

import { about, API as PUBLISHED, explain, formatTerm, search, SstimError } from '../src/index.js'
import { main } from '../src/cli.js'

// Offline: a miniature Concept Reference API in packages/fixtures/api/v1, read
// through a fetch that serves files, and what the Python client wrote from it:
// the rankings in terms-search.json, which prove the two rank alike, and the
// exact output of its `--json` command lines in cli-*.json.
const ROOT = new URL('../../../', import.meta.url)
const API = 'https://fixture.test/api/v1/'
const FIXTURE = new URL('packages/fixtures/api/v1/', ROOT)
const EXPECTED = JSON.parse(readFileSync(new URL('packages/fixtures/terms-search.json', ROOT), 'utf8'))
const golden = (name) => readFileSync(new URL(`packages/fixtures/${name}`, ROOT), 'utf8')

const reads = []
// Serves the fixture at `base`, and records each document it is asked for.
const serve = (base, rewrite = (relative, data) => data) => async (url) => {
  const relative = String(url).slice(base.length)
  reads.push(relative)
  try {
    const data = rewrite(relative, JSON.parse(readFileSync(new URL(relative, FIXTURE), 'utf8')))
    return { ok: true, status: 200, json: async () => data }
  } catch {
    return { ok: false, status: 404, json: async () => ({}) }
  }
}
const options = { api: API, fetch: serve(API) }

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

  it('says when a name fits no term, or several, and names the several', async () => {
    await expect(explain('nothing-like-this', options)).rejects.toThrow('no term in SSTIM 9.9.9 answers to')
    await expect(explain('Twin', options)).rejects
      .toThrow('several terms in SSTIM 9.9.9 answer to "Twin": sstim-v:twinA, sstim-v:twinB. Use an exact')
    await expect(explain('', options)).rejects.toThrow(SstimError)
  })

  it('prefers the label a term is shown by to an alternative label', async () => {
    expect((await explain('SMR', options)).curie).toBe('sstim-v:smr')
    expect((await explain('mu rhythm', options)).curie).toBe('sstim-v:smrOscillation')
  })

  it('finds a notation through the catalogue, whatever the local name', async () => {
    expect((await explain('rct', options)).curie).toBe('sstim-v:designRandomizedControlledTrial')
    await expect(explain('amplitude-modulation', options)).rejects
      .toThrow('sstim-v:techAmplitudeModulation, sstim-v:mechanismAmplitudeModulation')
  })

  it('reads records for a notation when the catalogue lists none', async () => {
    // An index built before notations were listed in it.
    const older = 'https://older.test/api/v1/'
    const fetch = serve(older, (relative, data) => relative.endsWith('/index.json') && data.terms
      ? { ...data, terms: data.terms.map(({ notations, ...entry }) => entry) }
      : data)
    expect((await explain('playback-start', { api: older, fetch })).curie).toBe('sstim-v:eventPlaybackStart')
    await expect(explain('rct', { api: older, fetch })).rejects.toThrow('no term')
  })

  it('says no term for a name too long to search for', async () => {
    await expect(explain('a'.repeat(200), options)).rejects.toThrow(/answers to "a+"\. Use an exact/)
  })

  it('reads a pinned release once', async () => {
    await explain('gamma-40', { ...options, release: '9.9.9' })
    const before = reads.length
    await explain('gamma-40', { ...options, release: '9.9.9' })
    expect(reads.length).toBe(before)
  })
})

describe('the sstim command line', () => {
  // The command line takes no API base, so the published address is served
  // from the fixture, as the Python suite does.
  const lines = []
  afterEach(() => { lines.length = 0; vi.restoreAllMocks(); vi.unstubAllGlobals() })
  const run = async (args) => {
    vi.stubGlobal('fetch', serve(PUBLISHED))
    vi.spyOn(console, 'log').mockImplementation((text) => lines.push(text))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const code = await main(args)
    return { code, out: lines.map(text => text + '\n').join('') }
  }

  it('prints --json byte for byte as the Python command line does', async () => {
    expect(await run(['search', '40', 'hz', '--limit', '3', '--json']))
      .toEqual({ code: 0, out: golden('cli-search.json') })
    lines.length = 0
    expect(await run(['explain', 'gamma-40', '--json'])).toEqual({ code: 0, out: golden('cli-explain.json') })
  })

  it('exits 1 when nothing matches, and prints an empty list as JSON', async () => {
    expect(await run(['search', 'zzzz', '--json'])).toEqual({ code: 1, out: '[]\n' })
  })

  it('prints its own version', async () => {
    const { code, out } = await run(['-V'])
    expect(code).toBe(0)
    expect(out).toMatch(/^@sstim\/core \d+\.\d+\.\d+\n$/)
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
