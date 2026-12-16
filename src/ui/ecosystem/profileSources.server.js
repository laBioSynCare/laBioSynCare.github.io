// Build-time loader for product profiles (ADR 0075). Server-only: it reads the
// repository's Turtle files, which the browser never needs for these pages.
//
// Three things happen here, once per build:
//
// 1. The committed implementation records are parsed (implementationRecords.js).
// 2. Every term a profile names gets its label and definition from the
//    ontology files themselves, so the page cannot show a stale label.
// 3. Each record is validated against SSTIM's shapes with the same data the
//    knowledge graph loads. A record that does not conform fails the build,
//    as the manual's worked example does: the page states a result it computed,
//    never one it was told.

import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { DataFactory, Parser, Store } from 'n3'
import SHACLValidator from 'rdf-validate-shacl'
import { DCT, RDFS, SH, SKOS } from '../../rdf/namespaces.js'
import { parseImplementationRecords, recordTurtle } from './implementationRecords.js'
import { mappedTerms, PRODUCT_PROFILES, reportedProfile } from './productProfiles.js'
import { buildProfile } from './profileModel.js'
import { STAKEHOLDERS } from './stakeholderDirectory.js'

const IMPLEMENTATIONS = 'static/ontology/instances/implementations/implementations.ttl'
const FRAMEWORK_RECORDS = 'static/ontology/instances/frameworks/bsc.ttl'
const FRAMEWORK_VOCABULARY = 'static/ontology/frameworks/bsc/bsc-vocab.ttl'
const PROTOCOL_DIRECTORY = 'static/ontology/instances/protocols'
const BSC_FRAMEWORK_BASE = 'https://w3id.org/sstim/framework/bsc'

const read = (path) => readFile(resolve(path), 'utf8')
const parse = (text) => new Parser().parse(text)

function englishFirst(objects) {
  const literals = objects.filter(term => term.termType === 'Literal')
  return (literals.find(term => term.language === 'en') ?? literals.find(term => !term.language) ?? literals[0])?.value ?? null
}

function describe(store, iri) {
  const objects = (predicate) => store.getObjects(DataFactory.namedNode(iri), predicate, null)
  return {
    label: englishFirst(objects(SKOS('prefLabel'))) ?? englishFirst(objects(RDFS('label'))),
    definition: englishFirst(objects(SKOS('definition'))) ?? englishFirst(objects(DCT('description'))),
    origin: iri.startsWith(BSC_FRAMEWORK_BASE) ? 'framework' : 'sstim',
  }
}

async function protocolFiles() {
  const { readdir } = await import('node:fs/promises')
  const names = await readdir(resolve(PROTOCOL_DIRECTORY))
  return names.filter(name => name.endsWith('.ttl')).map(name => `${PROTOCOL_DIRECTORY}/${name}`)
}

async function load() {
  const manifest = JSON.parse(await read('static/ontology/manifest.json'))
  const moduleById = new Map(manifest.modules.map(module => [module.id, module]))
  const full = manifest.profiles.find(profile => profile.id === 'full')
  const modulePaths = full.modules.map(id => moduleById.get(id).source.path)

  const [implementationsText, frameworkText, ...texts] = await Promise.all([
    read(IMPLEMENTATIONS),
    read(FRAMEWORK_RECORDS),
    read(FRAMEWORK_VOCABULARY),
    ...modulePaths.map(read),
    ...(await protocolFiles()).map(read),
  ])
  const records = parseImplementationRecords(implementationsText)
  const implementationQuads = parse(implementationsText)
  const frameworkQuads = parse(frameworkText)
  const parsed = texts.map(parse)
  const moduleQuads = parsed.slice(1, 1 + modulePaths.length).flat()
  const knowledge = new Store([...parsed.flat(), ...frameworkQuads, ...implementationQuads])

  // Validation mirrors `make shacl-instances` for these records: the Full
  // profile supplies the class hierarchy, the BSC framework record types the
  // framework a record names. sh:sparql constraints are stripped because
  // rdf-validate-shacl has none; they do not target implementations, and
  // pySHACL still runs them in `make validate`.
  const shapes = new Store(parse(await read(moduleById.get('shapes').source.path)))
  for (const quad of shapes.getQuads(null, SH('sparql'), null, null)) shapes.delete(quad)
  const data = new Store([...moduleQuads, ...frameworkQuads, ...implementationQuads])
  const report = await new SHACLValidator(shapes).validate(data)
  const subjects = new Set(records.map(record => record.iri))
  const failures = report.results
    .filter(result => subjects.has(result.focusNode?.value))
    .map(result => ({ focus: result.focusNode.value, message: result.message.map(m => m.value).join(' ') }))
  if (failures.length) {
    throw new Error(`Implementation records do not conform to SSTIM's shapes: ${JSON.stringify(failures)}`)
  }

  const recordLabels = Object.fromEntries(records.map(record => [record.iri, record.label]))
  return records.map(record => {
    const reported = reportedProfile(record.iri)
    const wanted = [...mappedTerms(reported), ...record.frameworks, ...record.protocols]
    const terms = Object.fromEntries(wanted.map(iri => [iri, describe(knowledge, iri)]))
    const labels = {
      ...recordLabels,
      ...Object.fromEntries(Object.entries(terms).map(([iri, term]) => [iri, term.label]).filter(([, value]) => value)),
    }
    const { quads, ...plain } = record
    return buildProfile({ ...plain, turtle: recordTurtle(record) }, reported, {
      terms,
      labels,
      validation: { conforms: true, shape: 'sstim-sh:ImplementationShape' },
      directoryEntry: STAKEHOLDERS.find(entry => entry.implementation === record.iri) ?? null,
    })
  })
}

let loading = null

/** Every implementation profile, built once per process. */
export function loadProfiles() {
  loading ??= load()
  return loading
}

/** Ids of the profiles that carry owner-published information. */
export const REPORTED_PROFILE_IRIS = PRODUCT_PROFILES.map(profile => profile.implementation)
