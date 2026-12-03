import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { DataFactory, Parser, Store } from 'n3'
import SHACLValidator from 'rdf-validate-shacl'

// ADR 0073: SSTIM records any means of stimulation, not only the realizations
// of an identified framework. A product, device, engine or service is an
// implementation whether or not a framework or protocol is named for it, and a
// framework may incorporate techniques without originating any. The negative
// controls pin what still fails: an unlabelled or undescribed record, a link to
// something that is not a framework or technique, and a "framework" that names
// no stimulation technique at all. sh:sparql constraints are stripped (the JS
// validator has no SPARQLConstraintComponent); pySHACL covers them in CI, among
// them the rule that an implementation is never also an organization or person.

const REPOSITORY_ROOT = new URL('../../', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('static/ontology/manifest.json', REPOSITORY_ROOT), 'utf8'))
const moduleById = new Map(manifest.modules.map(module => [module.id, module]))
const fullProfile = manifest.profiles.find(profile => profile.id === 'full')
const SH_SPARQL = DataFactory.namedNode('http://www.w3.org/ns/shacl#sparql')
const parseTtl = (f) => new Parser().parse(readFileSync(new URL(f, REPOSITORY_ROOT), 'utf8'))

const PREFIXES = `
@prefix sstim: <https://w3id.org/sstim#> .
@prefix sstim-v: <https://w3id.org/sstim/vocab#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix dct: <http://purl.org/dc/terms/> .
@prefix ex: <https://example.org/fix/> .
`

const INCORPORATING_FRAMEWORK = `
ex:framework a sstim:SensoryStimulationFramework ;
  rdfs:label "Fixture framework that originates nothing"@en ;
  dct:description "Synthetic framework applying techniques others defined."@en ;
  sstim:incorporatesTechnique sstim-v:techBinauralBeats, sstim-v:techIsochronicTones .
`

let validator
let baseQuads

beforeAll(() => {
  const shapes = new Store(parseTtl(moduleById.get('shapes').source.path))
  for (const q of shapes.getQuads(null, SH_SPARQL, null, null)) shapes.delete(q)
  validator = new SHACLValidator(shapes)
  baseQuads = fullProfile.modules
    .map(id => moduleById.get(id).source.path)
    .flatMap(parseTtl)
})

function validate(turtle) {
  const data = new Store(baseQuads)
  for (const q of new Parser().parse(PREFIXES + turtle)) data.add(q)
  return validator.validate(data)
}

function messagesFor(report, focus) {
  return report.results
    .filter(result => result.focusNode?.value === `https://example.org/fix/${focus}`)
    .flatMap(result => result.message.map(message => message.value))
}

describe('ADR 0073: any product, device or engine is an implementation', () => {
  const conforming = [
    ['a hardware device with no framework or protocol named', `
      ex:subject a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture light-and-sound device"@en ;
        dct:description "Synthetic hardware product; which framework it follows is unknown."@en .
    `],
    ['an engine that renders whatever protocol its user writes', `
      ex:subject a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture synthesis library"@en ;
        dct:description "Synthetic general-purpose engine."@en .
    `],
    ['a device that realizes one protocol and no framework', `
      ex:subject a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture 40 Hz device"@en ;
        dct:description "Synthetic device built for one published protocol."@en ;
        sstim:implementsProtocol <https://example.org/elsewhere/protocol> .
    `],
    ['a product that realizes a framework which originates no technique', INCORPORATING_FRAMEWORK + `
      ex:subject a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture app"@en ;
        dct:description "Synthetic application of that framework."@en ;
        sstim:implementsFramework ex:framework .
    `],
    ['a framework that originates a technique (the BSC shape, unchanged)', `
      ex:subject a sstim:SensoryStimulationFramework ;
        rdfs:label "Fixture originating framework"@en ;
        dct:description "Synthetic framework."@en ;
        sstim:definesTechnique sstim-v:techBinauralBeats .
    `],
  ]

  for (const [name, turtle] of conforming) {
    it(`accepts ${name}`, () => {
      const report = validate(turtle)
      expect(messagesFor(report, 'subject')).toEqual([])
      expect(messagesFor(report, 'framework')).toEqual([])
    })
  }

  const rejected = [
    ['an implementation without a label', `
      ex:subject a sstim:SensoryStimulationImplementation ;
        dct:description "Synthetic product."@en .
    `, /at least one rdfs:label/],
    ['an implementation without a description', `
      ex:subject a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture"@en .
    `, /dct:description/],
    ['an implementation naming something that is not a framework', `
      ex:subject a sstim:SensoryStimulationImplementation ;
        rdfs:label "Fixture"@en ;
        dct:description "Synthetic product."@en ;
        sstim:implementsFramework sstim-v:techBinauralBeats .
    `, /framework/],
    ['a framework that names no technique', `
      ex:subject a sstim:SensoryStimulationFramework ;
        rdfs:label "Fixture"@en ;
        dct:description "Synthetic framework with no stimulation content."@en .
    `, /technique/],
    ['a framework defining something that is not a technique', `
      ex:subject a sstim:SensoryStimulationFramework ;
        rdfs:label "Fixture"@en ;
        dct:description "Synthetic framework."@en ;
        sstim:definesTechnique ex:not-a-technique .
      ex:not-a-technique rdfs:label "Untyped"@en .
    `, /technique/],
  ]

  for (const [name, turtle, pattern] of rejected) {
    it(`rejects ${name}`, () => {
      const messages = messagesFor(validate(turtle), 'subject')
      expect(messages.length).toBeGreaterThan(0)
      expect(messages.join(' ')).toMatch(pattern)
    })
  }
})
