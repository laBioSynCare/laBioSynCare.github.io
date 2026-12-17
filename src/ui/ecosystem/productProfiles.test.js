// Product profiles (ADR 0075): the records, the owner-reported layer, and every
// view built from them. The loader test reads the committed Turtle, so a term
// renamed in the ontology or a record that stops conforming fails here first.

import { readFileSync } from 'node:fs'
import { Parser } from 'n3'
import { describe, expect, it } from 'vitest'
import { BIOSYNCARE_IRI, BSCLAB_IRI, SCHEMA, SSTIM, SSTIM_ORGANIZATION } from '../../rdf/namespaces.js'
import { IMPLEMENTATION_BASE, implementationPath, parseImplementationRecords, recordTurtle } from './implementationRecords.js'
import { mappedTerms, PRODUCT_PROFILES, reportedProfile, SHOWCASE_PROFILE } from './productProfiles.js'
import {
  buildProfile,
  developerExamples,
  graphFragment,
  profileDigest,
  profileJsonLd,
  relationshipGraph,
  statusLadder,
} from './profileModel.js'
import { loadProfiles } from './profileSources.server.js'
import { recordedCall, runWebAndMobile, showcaseQuestions, webAndMobile } from './showcaseQuestions.js'
import { STAKEHOLDERS } from './stakeholderDirectory.js'

const turtle = readFileSync(new URL('../../../static/ontology/instances/implementations/implementations.ttl', import.meta.url), 'utf-8')
const records = parseImplementationRecords(turtle)
const byIri = new Map(records.map(record => [record.iri, record]))

// CLAUDE.md §3.5, the same expression the directory test applies.
const CLAIM = /\b(treats?|cures?|fix(es)?|eliminates?|clinically proven|scientifically proven|proven to|guaranteed)\b/i

describe('implementation records', () => {
  it('reads every committed record with its identity', () => {
    expect(records.length).toBeGreaterThanOrEqual(3)
    for (const record of records) {
      expect(record.iri.startsWith(IMPLEMENTATION_BASE), record.iri).toBe(true)
      expect(record.path).toBe(implementationPath(record.iri))
      expect(record.label, record.iri).not.toBe('')
      expect(record.description, record.iri).not.toBe('')
    }
    const biosyncare = byIri.get(BIOSYNCARE_IRI.value)
    expect(biosyncare.sources.length).toBeGreaterThan(0)
    expect(biosyncare.label).toBe('BioSynCare')
    expect(biosyncare.types).toContain(SCHEMA('SoftwareApplication').value)
    expect(biosyncare.operatingSystems).toEqual(expect.arrayContaining(['Web', 'iOS', 'Android']))
    expect(byIri.get(BSCLAB_IRI.value).parts.length).toBeGreaterThan(0)
  })

  it('serializes one record as Turtle holding exactly its own statements', () => {
    for (const record of records) {
      const quads = new Parser().parse(recordTurtle(record))
      expect(quads.length, record.iri).toBe(record.quads.length)
      expect(new Set(quads.map(quad => quad.subject.value))).toEqual(new Set([record.iri]))
    }
  })

  it('answers nothing for a graph without records', () => {
    expect(parseImplementationRecords('')).toEqual([])
  })
})

describe('owner-reported profiles', () => {
  it('belong to a committed record and a directory entry', () => {
    const directory = new Map(STAKEHOLDERS.map(entry => [entry.id, entry]))
    for (const profile of PRODUCT_PROFILES) {
      expect(byIri.has(profile.implementation), profile.implementation).toBe(true)
      expect(directory.get(profile.directoryId)?.implementation).toBe(profile.implementation)
    }
    expect(reportedProfile(SHOWCASE_PROFILE)).not.toBeNull()
    expect(reportedProfile('https://example.org/none')).toBeNull()
  })

  it('date every check and cite a public https page for every statement', () => {
    for (const profile of PRODUCT_PROFILES) {
      expect(profile.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      const sources = [
        profile.sourceDocument.url,
        profile.summary.source,
        profile.scope.source,
        profile.uses.source,
        profile.platforms.source,
        ...profile.modalities.map(item => item.source),
        ...profile.techniques.map(item => item.source),
        ...profile.capabilities.map(item => item.source),
        ...profile.aiAccess.flatMap(item => [item.url, item.source]),
        ...profile.documentation.map(item => item.url),
      ]
      for (const url of sources) expect(new URL(url).protocol, url).toBe('https:')
    }
  })

  it('state a review and disclose any affiliation', () => {
    for (const profile of PRODUCT_PROFILES) {
      expect(['reviewed', 'pending', 'self-review-pending']).toContain(profile.review.state)
      expect(profile.review.text).not.toBe('')
      expect(profile.affiliation).not.toBe('')
    }
  })

  it('make no treatment or proof claim in their own words', () => {
    // The scope quote is the product's own disclaimer and is excluded on purpose.
    for (const profile of PRODUCT_PROFILES) {
      const words = [
        profile.affiliation,
        profile.review.text,
        profile.summary.quote,
        profile.tagline.quote,
        ...profile.uses.items,
        ...profile.techniques.map(item => `${item.label} ${item.note ?? ''}`),
        ...profile.capabilities.map(item => `${item.label} ${item.quote ?? ''} ${item.note ?? ''}`),
      ].join(' ')
      expect(words).not.toMatch(CLAIM)
    }
  })

  it('mark every mapping as the same or the nearest term, or leave it unmapped', () => {
    for (const profile of PRODUCT_PROFILES) {
      for (const item of [...profile.techniques, ...profile.capabilities]) {
        if (item.term === null) expect(item.match, item.label).toBeUndefined()
        else expect(['same', 'related'], item.label).toContain(item.match)
        if (item.match === 'related') expect(item.note, item.label).toBeTruthy()
      }
    }
  })
})

describe('profiles built from the repository', async () => {
  const profiles = await loadProfiles()
  const showcase = profiles.find(profile => profile.iri === SHOWCASE_PROFILE)

  it('builds one profile per record, each validated', () => {
    expect(profiles.map(profile => profile.iri).sort()).toEqual(records.map(record => record.iri).sort())
    for (const profile of profiles) {
      expect(profile.validation.conforms, profile.iri).toBe(true)
      expect(profile.turtle, profile.iri).toContain(profile.path)
    }
  })

  it('resolves every mapped term to a label and a definition in the committed sources', () => {
    for (const profile of profiles.filter(profile => profile.reported)) {
      const items = [...profile.reported.modalities, ...profile.reported.techniques, ...profile.reported.capabilities]
      const mapped = items.filter(item => item.term)
      expect(mapped.length).toBe(mappedTerms(reportedProfile(profile.iri)).length)
      for (const { term } of mapped) {
        expect(term.label, term.iri).not.toBe(term.curie)
        expect(term.definition, term.iri).toBeTruthy()
      }
    }
  })

  it('links the graph the way the w3id rules do', () => {
    expect(graphFragment(BIOSYNCARE_IRI.value)).toBe('biosyncare:')
    expect(graphFragment('https://w3id.org/sstim/framework/bsc')).toBe('bsc-fw:')
    expect(graphFragment(`${IMPLEMENTATION_BASE}bsclab/component/patch-studio`)).toBe('bsclab:component/patch-studio')
    expect(showcase.links.graph).toMatch(/\/graph\/#biosyncare:$/)
  })

  it('keeps the six levels apart and never claims what is not established', () => {
    const ladder = Object.fromEntries(statusLadder(showcase).map(step => [step.id, step.state]))
    expect(ladder).toEqual({
      listed: 'done',
      owner: 'pending',
      structured: 'partial',
      validated: 'partial',
      integration: 'none',
      evidence: 'none',
    })
    const unlisted = statusLadder({ ...showcase, directoryEntry: null, reported: null, validation: null })
    expect(unlisted.map(step => step.state)).toEqual(['none', 'none', 'partial', 'none', 'none', 'none'])
  })

  it('draws record links solid and reported links as reported', () => {
    const { nodes, edges } = relationshipGraph(showcase)
    expect(new Set(nodes.map(node => node.id)).size).toBe(nodes.length)
    const basisOf = Object.fromEntries(edges.map(edge => [edge.relation, edge.basis]))
    expect(basisOf['runs on']).toBe('record')
    expect(basisOf['implements framework']).toBe('record')
    expect(basisOf['documents technique']).toBe('reported')
    for (const edge of edges.filter(edge => edge.basis === 'reported')) {
      expect(['modality', 'technique', 'framework-technique']).toContain(nodes.find(node => node.id === edge.to).group)
    }
  })

  it('publishes schema.org metadata from the record alone', () => {
    const jsonLd = profileJsonLd(showcase, '/implementation/biosyncare/')
    const application = jsonLd['@graph'].find(node => node['@type'] === 'SoftwareApplication')
    expect(application['@id']).toBe(BIOSYNCARE_IRI.value)
    expect(application.url).toBe('https://biosyncare.com/')
    // No reported technique, rating, offer or claim reaches structured data.
    const text = JSON.stringify(jsonLd)
    for (const absent of ['aggregateRating', 'offers', 'review', 'Binaural', 'featureList']) expect(text).not.toContain(absent)
  })

  it('describes a device as a product, never as software', () => {
    // ADR 0073: any device can be an implementation. A record typed
    // schema:Product gets Product metadata, a manufacturer and no operating system.
    const maker = SSTIM_ORGANIZATION('example-maker').value
    const device = parseImplementationRecords(`
      @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
      @prefix dct: <http://purl.org/dc/terms/> .
      @prefix schema: <https://schema.org/> .
      <${IMPLEMENTATION_BASE}example-device> a <${SSTIM('SensoryStimulationImplementation').value}>, schema:Product ;
        rdfs:label "Example device" ; dct:description "A wearable." ;
        dct:contributor <${maker}> ;
        schema:operatingSystem "iOS" ; schema:url <https://device.example/> .`)[0]
    const profile = buildProfile(device, null, { labels: { [maker]: 'Example Maker' } })
    expect(profile.kind).toBe('Product or device')
    const node = profileJsonLd(profile, '/implementation/example-device/')['@graph']
      .find(entry => entry['@id'] === device.iri)
    expect(node['@type']).toBe('Product')
    expect(node.manufacturer.name).toBe('Example Maker')
    expect(node).not.toHaveProperty('operatingSystem')
    expect(node).not.toHaveProperty('author')
  })

  it('flattens the profile with the basis of each statement', () => {
    const digest = profileDigest(showcase)
    expect(digest).toContain('Recorded by SSTIM:')
    expect(digest).toContain('Reported by the product')
    expect(digest).toContain('Not established by SSTIM')
  })

  it('offers code that names the live identifier', () => {
    for (const example of developerExamples(showcase).filter(example => example.id !== 'terms')) {
      expect(example.code, example.id).toContain(BIOSYNCARE_IRI.value)
    }
  })

  it('labels every demonstration question by what kind of answer it is', () => {
    const questions = showcaseQuestions(showcase)
    expect(questions.length).toBeGreaterThanOrEqual(5)
    for (const question of questions) expect(['live', 'recorded', 'partial', 'planned']).toContain(question.kind)
  })

  it('finds every recorded call a question shows, and labels directory results as a listing', () => {
    const ids = showcaseQuestions(showcase).flatMap(question => question.recorded ?? [])
    expect(ids).toContain('directory-product')
    for (const id of ids) expect(recordedCall(id), id).not.toBeNull()
    const product = recordedCall('directory-product').response
    expect(product.results.find(hit => hit.name === showcase.label)?.record?.iri).toBe(showcase.iri)
    for (const id of ids.filter(id => recordedCall(id).tool === 'sstim_search_directory')) {
      expect(recordedCall(id).response.notice.join(' '), id).toMatch(/not endorsement/)
    }
  })

  it('builds a profile without an owner layer from the record alone', () => {
    const record = byIri.get(BSCLAB_IRI.value)
    const profile = buildProfile(record, null)
    expect(profile.reported).toBeNull()
    expect(relationshipGraph(profile).edges.every(edge => edge.basis === 'record')).toBe(true)
  })
})

describe('the web and mobile question', () => {
  const type = ['SensoryStimulationImplementation', 'schema:SoftwareApplication']
  const document = {
    '@graph': [
      { id: 'a', type, label: 'Both', 'schema:operatingSystem': ['Web', 'iOS'] },
      { id: 'b', type, label: { '@value': 'Web only' }, 'schema:operatingSystem': 'Web' },
      { id: 'c', type, label: 'Mobile only', 'schema:operatingSystem': ['Android'] },
      { id: 'd', type: 'SensoryStimulationFramework', label: 'Not a product', 'schema:operatingSystem': ['Web', 'iOS'] },
    ],
  }

  it('reads labels and platforms in either JSON-LD shape, products only', () => {
    expect(webAndMobile(document).map(match => match.label)).toEqual(['Both'])
    expect(webAndMobile(null)).toEqual([])
  })

  it('asks the identifier for JSON-LD and reports where it was served from', async () => {
    let asked = null
    const fetchImpl = async (url, init) => {
      asked = init.headers.Accept
      return { ok: true, url: 'https://example.org/served.jsonld', json: async () => document }
    }
    const result = await runWebAndMobile('https://example.org/id', fetchImpl)
    expect(asked).toBe('application/ld+json')
    expect(result).toMatchObject({ requested: 'https://example.org/id', served: 'https://example.org/served.jsonld', records: 3 })
    expect(result.matches).toHaveLength(1)
    await expect(runWebAndMobile('x', async () => ({ ok: false, status: 404 }))).rejects.toThrow('404')
  })
})
