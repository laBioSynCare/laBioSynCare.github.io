import { afterEach, describe, expect, it, vi } from 'vitest'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { main as findTerms } from '../../../examples/cookbook/js/find-terms.mjs'
import { alphaAudiovisual, main as describeStimulus } from '../../../examples/cookbook/js/describe-stimulus.mjs'
import { gamma40, main as gamma40Full } from '../../../examples/cookbook/js/gamma-40-full.mjs'

// The cookbook's JavaScript recipes, run against this repository and offline:
// they import '@sstim/core' by its published name, which the test config maps
// to this checkout's source, so a recipe is tested before it is published.
const ROOT = new URL('../../../', import.meta.url)
const MANIFEST = new URL('static/ontology/0.21.0/manifest.json', ROOT).pathname
const API = 'https://fixture.test/api/v1/'
const fetch = async (url) => {
  try {
    const body = readFileSync(new URL(String(url).slice(API.length), new URL('packages/fixtures/api/v1/', ROOT)), 'utf8')
    return { ok: true, status: 200, json: async () => JSON.parse(body) }
  } catch {
    return { ok: false, status: 404, json: async () => ({}) }
  }
}

describe('the cookbook recipes', () => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  afterEach(() => vi.clearAllMocks())

  it('finds terms', async () => {
    expect((await findTerms({ api: API, fetch })).curie).toBe('sstim-v:gamma40')
  })

  it('describes a stimulus and writes it only once it validates', async () => {
    expect(alphaAudiovisual().profile).toBe('core')
    expect(alphaAudiovisual({ levels: true }).profile).toBe('core-plus')
    const dir = mkdtempSync(join(tmpdir(), 'sstim-cookbook-'))
    try {
      const target = join(dir, 'alpha-av.ttl')
      const report = await describeStimulus(target, { manifest: MANIFEST })
      expect(report.ok, String(report)).toBe(true)
      expect(existsSync(target)).toBe(true)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('describes the 40 Hz stimulus in Full, partially checked here', async () => {
    expect(gamma40().profile).toBe('full')
    const report = await gamma40Full({ manifest: MANIFEST })
    expect(report.ok, String(report)).toBe(true)
    expect(report.partial).toBe(true)
  })
})
