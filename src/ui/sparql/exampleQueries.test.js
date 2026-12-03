import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import {
  INSTANCE_SOURCES,
  ONTOLOGY_SOURCES,
  mergeStores,
  parseIntoStore,
  staticInstanceSources,
} from '../../rdf/loader.js'
import { selectLimited } from '../../rdf/query.js'
import { EXAMPLE_QUERIES } from './exampleQueries.js'
import { logicalApplicationPath } from '../../config/applicationUrls.js'

const STATIC_ROOT = fileURLToPath(new URL('../../../static/', import.meta.url))
const staticExamples = EXAMPLE_QUERIES.filter(example => !example.requiresLive)
const liveExamples = EXAMPLE_QUERIES.filter(example => example.requiresLive)

async function loadRepositorySource(source) {
  const path = join(STATIC_ROOT, logicalApplicationPath(source.url).replace(/^\/+/, ''))
  const text = await readFile(path, 'utf8')
  return parseIntoStore(text, source.format ?? 'text/turtle', source.graph)
}

describe('curated SPARQL example contract', () => {
  let store
  let syntheticLiveStore

  beforeAll(async () => {
    const sources = [
      ...Object.values(ONTOLOGY_SOURCES),
      ...staticInstanceSources(),
    ]
    store = mergeStores(...await Promise.all(sources.map(loadRepositorySource)))
    syntheticLiveStore = mergeStores(
      store,
      ...await Promise.all(INSTANCE_SOURCES.ecosystemFixtures.map(loadRepositorySource)),
    )
  }, 30_000)

  for (const example of staticExamples) {
    it(`executes “${example.title}” against the current static graph`, async () => {
      const result = await selectLimited(store, example.sparql, 10_000, { timeoutMs: 20_000 })

      expect(result.truncated, `${example.id} unexpectedly exceeded the regression-test cap`).toBe(false)
      expect(result.rows.length, `${example.id} no longer demonstrates a matching result`).toBeGreaterThan(0)
      expect(result.columns.length, `${example.id} no longer projects variables`).toBeGreaterThan(0)
    }, 30_000)
  }

  it('joins framework and parent names while retaining implementations without website metadata', async () => {
    const example = EXAMPLE_QUERIES.find(item => item.id === 'catalog-implementations')
    const implementations = await parseIntoStore(`
      @prefix sstim: <https://w3id.org/sstim#> .
      @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
      @prefix dct: <http://purl.org/dc/terms/> .
      @prefix schema: <https://schema.org/> .
      @prefix ex: <https://example.org/> .
      ex:parent a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture parent" ;
        sstim:implementsFramework ex:framework ;
        schema:url <https://example.org/product> .
      ex:component a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture component" ;
        sstim:implementsFramework ex:framework ;
        dct:isPartOf ex:parent .
      ex:unlabelled-framework-product a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture without framework label" ;
        sstim:implementsFramework ex:unknown-framework .
      ex:framework-free-device a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture stating no framework" .
    `, 'text/turtle', 'https://w3id.org/sstim/graph/implementations')
    const frameworks = await parseIntoStore(`
      @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
      <https://example.org/framework> rdfs:label "Fixture framework"@en .
    `, 'text/turtle', 'https://w3id.org/sstim/graph/frameworks')
    const result = await selectLimited(mergeStores(implementations, frameworks), example.sparql, 100, { timeoutMs: 20_000 })
    expect(result.truncated).toBe(false)
    expect(result.columns).toEqual(['implementation', 'label', 'frameworkLabel', 'componentOf', 'website'])
    // ADR 0073: a product stating no framework is listed once, with no
    // framework, and not joined to the fixture framework's label.
    expect(result.rows).toHaveLength(4)
    const rows = new Map(result.rows.map(row => [row.implementation.value, row]))
    expect(rows.get('https://example.org/framework-free-device').frameworkLabel).toBeUndefined()
    const parent = rows.get('https://example.org/parent')
    expect(parent.frameworkLabel.value).toBe('Fixture framework')
    expect(parent.componentOf).toBeUndefined()
    expect(parent.website.value).toBe('https://example.org/product')
    const component = rows.get('https://example.org/component')
    expect(component.frameworkLabel.value).toBe('Fixture framework')
    expect(component.componentOf.value).toBe('Fixture parent')
    expect(component.website).toBeUndefined()
    expect(rows.get('https://example.org/unlabelled-framework-product').frameworkLabel.value)
      .toBe('https://example.org/unknown-framework')
  }, 30_000)

  it('keeps an implementation whose parent or framework is labelled only in another language', async () => {
    // Both name lookups are OPTIONALs whose FILTER here rejects every label.
    // Comunica 3.3 dropped the whole row in that case (GB-10); the description
    // promises an IRI instead, so a product named only in Portuguese, say,
    // must not vanish from the list.
    const example = EXAMPLE_QUERIES.find(item => item.id === 'catalog-implementations')
    const implementations = await parseIntoStore(`
      @prefix sstim: <https://w3id.org/sstim#> .
      @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
      @prefix dct: <http://purl.org/dc/terms/> .
      @prefix ex: <https://example.org/> .
      ex:pt-parent a sstim:SensoryStimulationImplementation ;
        rdfs:label "Produto de teste"@pt ;
        sstim:implementsFramework ex:framework .
      ex:component a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture component" ;
        sstim:implementsFramework ex:framework ;
        dct:isPartOf ex:pt-parent .
      ex:pt-framework-product a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture with a Portuguese-only framework label" ;
        sstim:implementsFramework ex:pt-framework .
    `, 'text/turtle', 'https://w3id.org/sstim/graph/implementations')
    const frameworks = await parseIntoStore(`
      @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
      <https://example.org/framework> rdfs:label "Fixture framework"@en .
      <https://example.org/pt-framework> rdfs:label "Estrutura de teste"@pt .
    `, 'text/turtle', 'https://w3id.org/sstim/graph/frameworks')
    const result = await selectLimited(mergeStores(implementations, frameworks), example.sparql, 100, { timeoutMs: 20_000 })
    expect(result.rows).toHaveLength(3)
    const rows = new Map(result.rows.map(row => [row.implementation.value, row]))
    expect(rows.get('https://example.org/component').componentOf.value)
      .toBe('https://example.org/pt-parent')
    expect(rows.get('https://example.org/pt-framework-product').frameworkLabel.value)
      .toBe('https://example.org/pt-framework')
    expect(rows.get('https://example.org/pt-parent').label.value).toBe('Produto de teste')
  }, 30_000)

  for (const example of liveExamples) {
    it(`executes live example “${example.title}” against the synthetic ecosystem contract`, async () => {
      // The real projection is intentionally mutable and is never copied into
      // a citable test snapshot. Its public-safe synthetic contract exercises
      // the same graph vocabulary and query shape without pinning real people.
      const result = await selectLimited(
        syntheticLiveStore,
        example.sparql,
        10_000,
        { timeoutMs: 20_000 },
      )

      expect(result.truncated).toBe(false)
      expect(result.rows.length).toBeGreaterThan(0)
      expect(result.columns).toEqual(['agentLabel', 'type'])
    }, 30_000)
  }
})
