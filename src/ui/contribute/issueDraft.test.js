import { describe, expect, it } from 'vitest'
import {
  FEEDBACK_KINDS, normalizeSstimIri, contributionRoute,
  contributionPrefill, feedbackIssueUrl,
} from './issueDraft.js'
import { applicationRoute } from '../../config/applicationUrls.js'

const term = 'https://w3id.org/sstim/vocab#techBinauralBeats'

describe('SSTIM contribution links', () => {
  it('only prefills SSTIM IRIs', () => {
    expect(normalizeSstimIri(term)).toBe(term)
    expect(normalizeSstimIri('https://w3id.org/sstim#Stimulus')).toBe('https://w3id.org/sstim#Stimulus')
    expect(normalizeSstimIri('https://w3id.org/sstim/framework/bsc/vocab#Voice'))
      .toBe('https://w3id.org/sstim/framework/bsc/vocab#Voice')
    for (const input of [
      'http://w3id.org/sstim#Stimulus',
      'https://w3id.org/sstim-evil#Stimulus',
      'https://w3id.org.evil.test/sstim#Stimulus',
      'https://w3id.org/sstim?untrusted=1#Stimulus',
      'javascript:alert(1)', 'sstim:Stimulus', null, '',
    ]) expect(normalizeSstimIri(input)).toBe('')
  })

  it('creates a stable entry route and round-trips a fragment IRI and label', () => {
    const route = contributionRoute(term, 'Binaural beats')
    // The route carries the deployment's mount path (/sstim on the W3C CG site).
    expect(route.startsWith(`${applicationRoute('/contribute/')}?`)).toBe(true)
    const search = route.slice(route.indexOf('?'))
    expect(contributionPrefill(search)).toEqual({ targetIri: term, label: 'Binaural beats', release: '' })
    expect(contributionRoute('https://example.com/no')).toBe(applicationRoute('/contribute/'))
    expect(contributionPrefill('?label=Fake&term=https://example.com/no'))
      .toEqual({ targetIri: '', label: '', release: '' })
  })

  it('carries a frozen term release through to the reviewable GitHub draft', () => {
    for (const release of ['0.20.0', '0.21.0']) {
      const fields = contributionPrefill(new URLSearchParams({ term, release }))
      expect(fields.release).toBe(release)
      const draft = new URL(feedbackIssueUrl({ ...fields, description: 'Check the definition.' }))
      expect(draft.searchParams.get('body')).toContain('## SSTIM version / release (if known)\n\n' + release)
    }
    expect(contributionPrefill(new URLSearchParams({ term, release: 'untrusted text' })).release).toBe('')
    expect(contributionPrefill('?term=invalid&release=0.20.0').release).toBe('')
  })

  it('never embeds proposed private feedback into entry-point links', () => {
    const route = contributionRoute(term)
    expect(route).not.toContain('body=')
    expect(route).not.toContain('description=')
  })
})

describe('reviewable GitHub drafts', () => {
  it('requires an actual description and preserves Unicode and the exact target', () => {
    expect(feedbackIssueUrl({ description: '   ' })).toBe('')
    const url = new URL(feedbackIssueUrl({
      kind: 'alternative', targetIri: term, label: 'Binaural beats',
      description: 'Une distinction à préciser: vibração / percepción.',
      suggestion: 'Represent competing interpretations, not one true claim.',
      evidence: 'https://example.edu/article', release: '0.19.0',
    }))
    expect(url.origin).toBe('https://github.com')
    expect(url.pathname).toBe('/w3c-cg/sstim/issues/new')
    expect(url.searchParams.get('title')).toContain('Binaural beats')
    const body = url.searchParams.get('body')
    for (const x of [term, 'Alternative interpretation', 'vibração / percepción',
      'Represent competing interpretations', 'https://example.edu/article', '0.19.0',
      'Not submitted automatically']) expect(body).toContain(x)
  })

  it('rejects an incorrect target instead of silently assigning the wrong concept', () => {
    expect(feedbackIssueUrl({ description: 'A correction', targetIri: 'https://example.com/term' })).toBe('')
  })

  it('supports target-free missing-concept proposals without defining RDF classes', () => {
    const url = feedbackIssueUrl({ kind: 'missing', description: 'A stimulus phenomenon not yet described.' })
    expect(new URL(url).searchParams.get('body')).toContain('Missing concept')
    // A maintained taxonomy can grow: guard semantic coverage and uniqueness,
    // not a hard-coded count that would reject legitimate new report types.
    const values = FEEDBACK_KINDS.map(item => item.value)
    expect(new Set(values).size).toBe(values.length)
    expect(values).toEqual(expect.arrayContaining([
      'correction', 'question', 'alternative', 'missing', 'mapping',
      'flaw', 'need', 'evidence',
    ]))
    for (const kind of ['flaw', 'need', 'evidence']) {
      const body = new URL(feedbackIssueUrl({ kind, description: 'Evidence-backed test case.' }))
        .searchParams.get('body')
      expect(body).toContain(FEEDBACK_KINDS.find(item => item.value === kind).label)
      expect(body).toContain('Not submitted automatically')
    }
  })
})
