import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseTurtle, Stimulus } from '@sstim/core'
import { Signal } from '@sstim/core/session'
import { search } from '@sstim/core/terms'

test('describe and read back a stimulus from the public imports', () => {
  const stimulus = new Stimulus('https://example.org/stimulus/', { label: 'Sound and light' })
  const signal = stimulus.signal({ hz: 10 })
  assert.ok(signal instanceof Signal)
  stimulus.channel('Sound', { signal, carrierHz: 200 })
  stimulus.channel('Light', { signal })
  assert.equal(stimulus.profile, 'core')
  const quads = parseTurtle(stimulus.toTurtle())
  assert.ok(quads.some(({ object }) => object.value === 'Sound'))
  assert.ok(quads.some(({ object }) => object.value === 'Light'))
})

test('search a pinned catalogue from the terms-only import', async () => {
  const matches = await search('alpha', {
    release: '0.21.0',
    fetch: async () => new Response(JSON.stringify({
      model: 'sstim-concept-reference-v1',
      release: '0.21.0',
      terms: [{ iri: 'https://example.org/alpha', curie: 'example:alpha', label: 'Alpha', kind: 'concept' }],
    })),
  })
  assert.deepEqual(matches.map(match => [match.curie, match.release]), [['example:alpha', '0.21.0']])
})
