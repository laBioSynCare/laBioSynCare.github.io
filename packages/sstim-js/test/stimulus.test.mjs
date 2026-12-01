import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { Parser, Writer } from 'n3'

import { SstimError, Stimulus } from '../src/index.js'

// Offline, like the rest of this suite: validation resolves the frozen manifest
// of the most recent release in this repository.
const RELEASE = '0.21.0'
const ROOT = new URL('../../../', import.meta.url)
const MANIFEST = new URL(`static/ontology/${RELEASE}/manifest.json`, ROOT).pathname
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8')
const PROFILES = ['core', 'core-plus', 'full']
const BELOW = { 'core-plus': 'core', full: 'core-plus' }
const BASE = 'https://example.org/stimuli/test/'

function fixtureStimulus (profile) {
  const spec = JSON.parse(read('packages/fixtures/stimulus-parity.json'))
  const part = spec.descriptions[profile]
  const stimulus = new Stimulus(spec.base, part.stimulus)
  const signals = part.signals.map(s => stimulus.signal(s))
  for (const { label, signal, ...rest } of part.channels) stimulus.channel(label, { ...rest, signal: signals[signal] })
  return stimulus
}

const ntriples = (quads) =>
  new Writer({ format: 'N-Triples' }).quadsToString(quads).split('\n').filter(Boolean).sort().join('\n') + '\n'

describe('the stimulus builder', () => {
  it('emits exactly the triples of the golden files shared with the Python client', () => {
    for (const profile of PROFILES) {
      expect(ntriples(fixtureStimulus(profile).quads()), profile)
        .toBe(read(`packages/fixtures/stimulus-parity-${profile}.nt`))
    }
  })

  it('reports the smallest profile that holds each description, and conforms to it', async () => {
    for (const profile of PROFILES) {
      const stimulus = fixtureStimulus(profile)
      expect(stimulus.profile).toBe(profile)
      const report = await stimulus.validate({ manifest: MANIFEST })
      expect(report.ok, String(report)).toBe(true)
      expect(report.profile).toBe(profile)
    }
  })

  it('is rejected by the profile below the one it reports', async () => {
    for (const [profile, below] of Object.entries(BELOW)) {
      const report = await fixtureStimulus(profile).validate({ profile: below, manifest: MANIFEST })
      expect(report.ok, profile).toBe(false)
    }
  })

  it('round-trips its Turtle to the same triples', () => {
    for (const profile of PROFILES) {
      const stimulus = fixtureStimulus(profile)
      expect(ntriples(new Parser().parse(stimulus.toTurtle()))).toBe(ntriples(stimulus.quads()))
    }
  })

  it('refuses each broken call with the reason, as the Python client does', () => {
    const stimulus = new Stimulus(BASE, { label: 't' })
    const signal = stimulus.signal({ hz: 10 })
    const foreign = new Stimulus(BASE, { label: 'u' }).signal({ hz: 10 })
    const refuses = (pattern, call) => expect(call).toThrow(pattern)
    refuses(/under https:\/\/w3id.org\/sstim/, () => new Stimulus('https://w3id.org/sstim/mine/', { label: 't' }))
    refuses(/end with/, () => new Stimulus('https://example.org/x', { label: 't' }))
    refuses(/regime/, () => new Stimulus(BASE, { label: 't', regime: 'random' }))
    refuses(/not both/, () => stimulus.signal({ hz: 10, hzMin: 8, hzMax: 12 }))
    refuses(/0 <= hzMin <= hzMax/, () => stimulus.signal({ hzMin: 12, hzMax: 8 }))
    refuses(/must be a finite number/, () => stimulus.signal({ hz: '10' }))
    refuses(/sampled/, () => stimulus.signal({ hz: 10, shape: 'sampled' }))
    refuses(/returned by this stimulus/, () => stimulus.channel('a', { signal: foreign }))
    refuses(/positive/, () => stimulus.channel('a', { signal, seconds: 0 }))
    refuses(/lacks medium, placement, parameter, mechanism/,
      () => stimulus.channel('a', { signal, modality: 'visual' }))
    refuses(/no carrier/, () => stimulus.channel('a', {
      signal, carrierHz: 200, modality: 'visual', medium: 'visual-light', placement: 'eyes',
      parameter: 'luminance', mechanism: 'direct-presentation'
    }))
    refuses(/cannot be negative/, () => stimulus.channel('a', { signal, luminance: -1 }))
    refuses(/at least one channel/, () => stimulus.quads())
    expect(() => stimulus.quads()).toThrow(SstimError)
  })

  it('states Full throughout or not at all', () => {
    const stimulus = new Stimulus(BASE, { label: 't' })
    const signal = stimulus.signal({ hz: 10 })
    stimulus.channel('plain', { signal })
    stimulus.channel('full', {
      signal, modality: 'visual', medium: 'visual-light', placement: 'eyes',
      parameter: 'luminance', mechanism: 'direct-presentation'
    })
    expect(() => stimulus.quads())
      .toThrow('signals without a shape: 10 Hz signal; channels without the five Full facts: plain')
  })
})
