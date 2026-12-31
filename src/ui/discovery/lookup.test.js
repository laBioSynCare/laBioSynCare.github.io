import { describe, expect, it } from 'vitest'
import { SSTIM_V } from '../../rdf/namespaces.js'
import { choices, examples, guide, lookup, query, tagged } from './lookup.js'

describe('cross-project topic lookup', () => {
  it('keeps the complete catalog and both published subjects', () => {
    expect(examples).toHaveLength(46)
    expect(new Set(examples.map(item => item.url)).size).toBe(46)
    expect(tagged).toHaveLength(2)
    expect(guide).toBe('https://progpomo.pages.dev/binaural-beats.html')
    expect(query).not.toMatch(/binaural|monaural|audiojs|progpomo/i)
    expect(choices[0].topic.equals(SSTIM_V('techBinauralBeats'))).toBe(true)
  })

  it('matches on the shared identifier and keeps the original query repeatable', async () => {
    const [original, mono, absent] = choices
    const [first, second, empty, repeat] = await Promise.all(
      [original, mono, absent, original].map(lookup)
    )
    expect(first.map(item => item.url)).toEqual(['https://audiojs.dev/web-audio-api/examples/binaural-beats/'])
    expect(second.map(item => item.url)).toEqual(['https://audiojs.dev/web-audio-api/examples/beating/'])
    expect(empty).toEqual([])
    expect(repeat).toEqual(first)
  }, 30000)
})
