import test from 'node:test'
import assert from 'node:assert/strict'
import { conceptWords, rankByWords, withWordSearch } from '../src/conceptWords.mjs'

const term = (curie, label, definition, extra = {}) => ({
  iri: 'https://w3id.org/sstim/vocab#' + curie.split(':')[1], curie, label, definition,
  kind: 'concept', module: 'vocab', deprecated: false, path: 'terms/' + curie.length + '.json', ...extra,
})
const TERMS = [
  term('sstim-v:techVibroacoustic', 'Vibroacoustic Therapy', 'Low-frequency sound felt through the body.'),
  term('sstim-v:techPhoticDriving', 'Photic / Flicker Visual Driving', 'A light source switched at a target rate.',
    { alternativeLabels: [{ value: 'flicker stimulation', language: 'en' }] }),
  term('sstim-v:techGamma40Auditory', 'Gamma 40 Hz Auditory', 'Sound modulated at 40 Hz.'),
  term('sstim-v:armSham', 'sham arm', 'An arm that gets, for example, constant light instead of 40 Hz flicker.'),
  term('sstim-v:techElectroconvulsiveTherapy', 'Electroconvulsive Therapy', 'A psychiatric treatment.'),
  term('sstim-v:techMusicStructural', 'Structural Music', 'Music whose structure carries the stimulus.'),
  term('sstim-v:actionReducedIntensity', 'reduced intensity', 'The intensity was reduced.'),
  term('sstim-v:rhythmicCueing', 'Rhythmic Cueing', 'Cues at a steady rate, for walking.'),
  term('sstim-v:oldFlicker', 'flicker (old)', 'Flicker light.', { deprecated: true }),
  term('sstim:hasFlicker', 'has flicker', 'Links a signal to its flicker.', { kind: 'property' }),
]
const found = (query, options) => rankByWords(query, TERMS, options).hits.map(hit => hit.entry.curie)

const empty = { release: '9.9.9', query: 'q', totalMatches: 0, results: [] }
const catalog = (data = { release: '9.9.9', terms: TERMS }, status = 200) => {
  const calls = []
  const fetchImpl = async url => { calls.push(String(url)); return new Response(JSON.stringify(data), { status }) }
  return { calls, fetchImpl }
}

test('a phrase that matches is answered untouched, without a second read', async () => {
  const answer = { ...empty, totalMatches: 1, results: [{ curie: 'sstim-v:x' }] }
  const { calls, fetchImpl } = catalog()
  const client = withWordSearch({ searchConcepts: async () => answer, getConcept: () => 'kept' }, { fetchImpl })
  assert.equal(await client.searchConcepts({ query: 'x y' }), answer)
  assert.equal(client.getConcept(), 'kept')
  assert.deepEqual(calls, [])
})

test('one extra word no longer hides the term', async () => {
  const { calls, fetchImpl } = catalog()
  const client = withWordSearch({ searchConcepts: async () => empty }, { fetchImpl })
  const result = await client.searchConcepts({ query: 'vibroacoustic therapy bed', limit: 5 })
  assert.equal(result.totalMatches, 1)
  assert.equal(result.results[0].curie, 'sstim-v:techVibroacoustic')
  assert.deepEqual(result.results[0].matchedWords, ['vibroacoustic', 'therapy'])
  assert.deepEqual(result.wordsNotFound, ['bed'])
  assert.match(result.notice, /No SSTIM term contains this whole phrase/)
  assert.equal(result.results[0].detailUrl,
    'https://w3c-cg.github.io/sstim/api/v1/releases/9.9.9/' + TERMS[0].path)
  await client.searchConcepts({ query: 'flicker lamp' })
  assert.equal(calls.length, 1, 'a frozen catalog is read once')
})

test('words are split, reduced and reported as typed', () => {
  assert.deepEqual(conceptWords('40hz Flickering lights for the stimuli').map(([typed]) => typed),
    ['40', 'hz', 'flickering', 'lights', 'stimuli'])
  assert.deepEqual(conceptWords('40hz Flickering lights for the stimuli').map(([, token]) => token),
    ['40', 'hz', 'flicker', 'light', 'stimulus'])
})

test('a term that names the thing is not buried by a definition that mentions it', () => {
  assert.equal(found('flickering light')[0], 'sstim-v:techPhoticDriving')
  assert.ok(found('40 Hz light flicker').includes('sstim-v:techPhoticDriving'))
})

test('a general word alone matches nothing: music therapy is not every therapy', () => {
  assert.deepEqual(found('music therapy'), ['sstim-v:techMusicStructural'])
  assert.deepEqual(found('aromatherapy device'), [])
})

test('a made-up identifier still finds nothing', () => {
  assert.deepEqual(found('sstim:TotallyFictionalTerm'), [])
  assert.deepEqual(found('sstim-v:techImaginary'), [])
})

test('short words and numbers match whole words only', () => {
  assert.ok(!found('red light').includes('sstim-v:actionReducedIntensity'))
  assert.ok(found('walking cue')[0] === 'sstim-v:rhythmicCueing')
  assert.deepEqual(found('4 Hz sound').filter(curie => curie === 'sstim-v:armSham'), [])
})

test('kind and deprecated filters hold in the second pass', () => {
  assert.deepEqual(found('flicker lamp', { kind: 'property' }), ['sstim:hasFlicker'])
  assert.ok(!found('flicker lamp').includes('sstim-v:oldFlicker'))
  assert.ok(found('flicker lamp', { includeDeprecated: true }).includes('sstim-v:oldFlicker'))
})

test('nothing found, or a failed second read, stays the first answer', async () => {
  const none = withWordSearch({ searchConcepts: async () => empty }, catalog())
  assert.equal(await none.searchConcepts({ query: 'snoezelen' }), empty)
  const down = withWordSearch({ searchConcepts: async () => empty }, catalog({}, 503))
  assert.equal(await down.searchConcepts({ query: 'flicker lamp' }), empty)
  const other = withWordSearch({ searchConcepts: async () => empty }, catalog({ release: '1.0.0', terms: TERMS }))
  assert.equal(await other.searchConcepts({ query: 'flicker lamp' }), empty)
})
