import { describe, expect, it } from 'vitest'
import { DataFactory, Store } from 'n3'
import { buildGraphElements } from '../../rdf/graph.js'
import { parseIntoStore } from '../../rdf/loader.js'
import {
  expandIri,
  MAX_DRAFT_QUADS,
  mergeDraftElements,
  overlayDraft,
  parseDraft,
  statementEdges,
} from './draftOverlay.js'

const { namedNode, literal, quad } = DataFactory

const PREFIXES = `
@prefix owl:   <http://www.w3.org/2002/07/owl#> .
@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .
@prefix skos:  <http://www.w3.org/2004/02/skos/core#> .
@prefix sstim: <https://w3id.org/sstim#> .
`
const BASE = `${PREFIXES}
sstim:Stimulation a owl:Class ; rdfs:label "Stimulation"@en .
sstim:SensoryStimulation a owl:Class ;
    rdfs:label "Sensory stimulation"@en ;
    skos:definition "The authoritative definition."@en ;
    rdfs:subClassOf sstim:Stimulation .
`
const STIMULATION = 'https://w3id.org/sstim#Stimulation'
const SENSORY = 'https://w3id.org/sstim#SensoryStimulation'
const PROPOSED = 'https://w3id.org/sstim#ProposedThing'

async function base() {
  // A module graph, as the loader gives every source one.
  const store = await parseIntoStore(BASE, 'text/turtle', 'https://example.org/graph/module')
  return { store, elements: await buildGraphElements(store) }
}

function draftOf(turtle, extra = {}) {
  return { title: 'Test proposal', why: '', select: '', depth: null, turtle: `${PREFIXES}${turtle}`, ...extra }
}

describe('overlayDraft', () => {
  it('draws a proposed class under an existing one, though the two live in different graphs', async () => {
    const { store, elements: baseElements } = await base()
    const before = store.size
    const { elements, info } = await overlayDraft({
      baseStore: store,
      baseElements,
      draft: draftOf(`sstim:ProposedThing a owl:Class ; rdfs:label "Proposed thing"@en ;
        rdfs:subClassOf sstim:SensoryStimulation .`),
      build: (draftStore) => buildGraphElements(draftStore),
    })

    expect(elements.find((e) => e.data.id === PROPOSED)?.data.proposed).toBe('new')
    const edge = elements.find((e) => e.data.source === PROPOSED && e.data.target === SENSORY)
    expect(edge?.data).toMatchObject({ kind: 'subClassOf', proposed: 'new' })
    expect(info.seeds).toEqual(new Set([PROPOSED]))
    expect(info.primaryId).toBe(PROPOSED)
    expect(info.changedIds.size).toBe(0)
    // The authoritative store is read, never written.
    expect(store.size).toBe(before)
  })

  it('marks an existing entry it restates as changed and never shows the draft as SSTIM’s text', async () => {
    const { store, elements: baseElements } = await base()
    const { elements, info } = await overlayDraft({
      baseStore: store,
      baseElements,
      draft: draftOf('sstim:SensoryStimulation skos:definition "A rewrite from a link."@en .'),
      build: (draftStore) => buildGraphElements(draftStore),
    })
    const sensory = elements.find((e) => e.data.id === SENSORY)
    expect(sensory.data.proposed).toBe('changed')
    expect(sensory.data.definition).toBe('The authoritative definition.')
    expect(info.seeds).toEqual(new Set([SENSORY]))
    expect(info.statements.get(SENSORY)).toEqual([
      { predicate: 'skos:definition', object: '“A rewrite from a link.” @en' },
    ])
  })

  it('adds nothing for a relation SSTIM already has', async () => {
    const { store, elements: baseElements } = await base()
    const { elements } = await overlayDraft({
      baseStore: store,
      baseElements,
      draft: draftOf('sstim:SensoryStimulation rdfs:subClassOf sstim:Stimulation .'),
      build: (draftStore) => buildGraphElements(draftStore),
    })
    expect(elements.filter((e) => e.data.source && e.data.proposed)).toEqual([])
    expect(elements.filter((e) => e.data.source && e.data.target === STIMULATION)).toHaveLength(1)
  })

  it('selects the entry the draft names, by CURIE', async () => {
    const { store, elements: baseElements } = await base()
    const { info } = await overlayDraft({
      baseStore: store,
      baseElements,
      draft: draftOf(`sstim:A a owl:Class ; rdfs:subClassOf sstim:Stimulation .
        sstim:B a owl:Class ; rdfs:subClassOf sstim:Stimulation .`, { select: 'sstim:B' }),
      build: (draftStore) => buildGraphElements(draftStore),
    })
    expect(info.primaryId).toBe('https://w3id.org/sstim#B')
    expect(info.seeds.size).toBe(2)
  })
})

describe('parseDraft', () => {
  it('reads plain Turtle only, so a draft cannot name a graph of its own', () => {
    expect(() => parseDraft('<https://a.example/g> { <https://a.example/s> <https://a.example/p> "o" . }'))
      .toThrow(/could not be read/)
  })

  it('caps the number of statements a link may carry', () => {
    const many = Array.from({ length: MAX_DRAFT_QUADS + 1 },
      (_, i) => `<https://a.example/s${i}> <https://a.example/p> "o" .`).join('\n')
    expect(() => parseDraft(many)).toThrow(/at most/)
  })
})

describe('mergeDraftElements', () => {
  it('admits only web IRIs, and only web sources, because the panel turns them into links', () => {
    const draftStore = new Store([
      quad(namedNode('javascript:alert(1)'), namedNode('http://www.w3.org/2000/01/rdf-schema#label'), literal('x')),
      quad(namedNode('https://example.org/a'), namedNode('http://www.w3.org/2000/01/rdf-schema#label'), literal('a')),
    ])
    const { elements, newIds } = mergeDraftElements([], [
      { data: { id: 'javascript:alert(1)', iri: 'javascript:alert(1)', kind: 'owlClass' } },
      { data: { id: 'https://example.org/a', iri: 'https://example.org/a', kind: 'catalogProtocol',
        sourceLinks: ['https://ok.example/paper', 'javascript:alert(2)'] } },
      { data: { id: 'e1', source: 'https://example.org/a', target: 'https://example.org/a',
        kind: 'catalogRelation', iri: 'javascript:alert(3)' } },
    ], draftStore)
    expect([...newIds]).toEqual(['https://example.org/a'])
    expect(elements).toHaveLength(1)
    expect(elements[0].data.sourceLinks).toEqual(['https://ok.example/paper'])
  })

  it('adds a relation between existing entries only when the draft states it', () => {
    const baseElements = [{ data: { id: 'https://x.example/a' } }, { data: { id: 'https://x.example/b' } }]
    const projection = [
      { data: { id: 'p1', source: 'https://x.example/a', target: 'https://x.example/b', kind: 'related', label: 'related' } },
    ]
    const silent = mergeDraftElements(baseElements, projection, new Store())
    expect(silent.elements.filter((e) => e.data.source)).toHaveLength(0)
    const stated = mergeDraftElements(baseElements, projection, new Store([
      quad(namedNode('https://x.example/a'), namedNode('http://www.w3.org/2004/02/skos/core#related'), namedNode('https://x.example/b')),
    ]))
    expect(stated.elements.filter((e) => e.data.source)).toHaveLength(1)
    expect(stated.changedIds).toEqual(new Set(['https://x.example/a']))
  })
})

describe('expandIri', () => {
  it('expands a registered CURIE and passes a web IRI through', () => {
    expect(expandIri('sstim-v:techPacedBreathing')).toBe('https://w3id.org/sstim/vocab#techPacedBreathing')
    expect(expandIri('https://w3id.org/sstim#Stimulation')).toBe(STIMULATION)
    expect(expandIri('nope:thing')).toBe('')
    expect(expandIri('javascript:alert(1)')).toBe('')
  })
})

describe('statementEdges', () => {
  const MODALITY = 'https://w3id.org/sstim#techniqueModality'
  const elements = [
    { data: { id: 'https://x.example/new' } },
    { data: { id: 'https://x.example/auditory' } },
    { data: { id: 'https://x.example/parent' } },
    { data: { id: 'e', source: 'https://x.example/new', target: 'https://x.example/parent', kind: 'subClassOf' } },
  ]
  const baseStore = new Store([
    quad(namedNode(MODALITY), namedNode('http://www.w3.org/2000/01/rdf-schema#label'), literal('technique modality', 'en')),
  ])

  it('draws what a proposal says between drawn nodes, labelled by the property', () => {
    const quads = [
      quad(namedNode('https://x.example/new'), namedNode(MODALITY), namedNode('https://x.example/auditory')),
      quad(namedNode('https://x.example/new'), namedNode('https://x.example/vocab#someRelation'), namedNode('https://x.example/auditory')),
    ]
    const edges = statementEdges(elements, quads, baseStore)
    expect(edges).toHaveLength(1)
    expect(edges[0].data).toMatchObject({
      source: 'https://x.example/new', target: 'https://x.example/auditory',
      label: 'technique modality', kind: 'catalogRelation', proposed: 'new',
    })
  })

  it('leaves types, undrawn ends and relations already drawn to the builder', () => {
    const quads = [
      quad(namedNode('https://x.example/new'), namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#type'), namedNode('https://x.example/auditory')),
      quad(namedNode('https://x.example/new'), namedNode(MODALITY), namedNode('https://x.example/not-drawn')),
      quad(namedNode('https://x.example/new'), namedNode('http://www.w3.org/2000/01/rdf-schema#subClassOf'), namedNode('https://x.example/parent')),
    ]
    expect(statementEdges(elements, quads, baseStore)).toEqual([])
  })

  it('humanises a property with no label', () => {
    const quads = [quad(namedNode('https://x.example/new'), namedNode('https://x.example/v#hasStimulusTemporalStructure'), namedNode('https://x.example/auditory'))]
    expect(statementEdges(elements, quads, new Store())[0].data.label).toBe('has stimulus temporal structure')
  })
})
