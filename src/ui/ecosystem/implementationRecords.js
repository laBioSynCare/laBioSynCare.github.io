// Read SSTIM's committed implementation records into plain objects.
//
// The records live in static/ontology/instances/implementations/
// implementations.ttl, a protected file (CLAUDE.md §3.4). This module only
// reads it. Everything a product profile shows as "recorded in SSTIM" comes
// from here, so the profile page, its JSON-LD, its Turtle view and its graph
// view cannot disagree with the record that w3id.org serves for the same IRI.
//
// Pure: it takes Turtle text and returns data. The build-time loader
// (profileSources.server.js) supplies the file.

import { DataFactory, Parser, Writer } from 'n3'
import {
  DCT, PREFIXES, PROV, RDF, RDFS, SCHEMA, SSTIM, SSTIM_IMPLEMENTATION,
} from '../../rdf/namespaces.js'

export const IMPLEMENTATION_BASE = SSTIM_IMPLEMENTATION('').value

const ONE = (store, subject, predicate) =>
  store.find(quad => quad.subject.value === subject && quad.predicate.value === predicate)?.object ?? null
const ALL = (quads, subject, predicate) => quads
  .filter(quad => quad.subject.value === subject && quad.predicate.value === predicate)
  .map(quad => quad.object)
  .sort((a, b) => a.value.localeCompare(b.value))

const text = (term) => term?.value ?? null
const iris = (terms) => terms.filter(term => term.termType === 'NamedNode').map(term => term.value)
const literals = (terms) => [...new Set(terms.filter(term => term.termType === 'Literal').map(term => term.value))]

/** `https://w3id.org/sstim/implementation/bsclab/component/patch-studio` → `bsclab/component/patch-studio`. */
export function implementationPath(iri) {
  return typeof iri === 'string' && iri.startsWith(IMPLEMENTATION_BASE)
    ? iri.slice(IMPLEMENTATION_BASE.length).replace(/\/+$/, '')
    : null
}

/**
 * Every subject typed sstim:SensoryStimulationImplementation, sorted by label.
 * @param {string} turtle
 */
export function parseImplementationRecords(turtle) {
  const quads = new Parser().parse(turtle)
  const implementationType = SSTIM('SensoryStimulationImplementation').value
  const subjects = [...new Set(quads
    .filter(quad => quad.predicate.value === RDF('type').value && quad.object.value === implementationType)
    .map(quad => quad.subject.value))]

  return subjects.map(iri => {
    const own = quads.filter(quad => quad.subject.value === iri)
    const one = (predicate) => ONE(own, iri, predicate.value)
    const all = (predicate) => ALL(own, iri, predicate.value)
    return {
      iri,
      path: implementationPath(iri),
      types: iris(all(RDF('type'))),
      label: text(one(RDFS('label'))),
      description: text(one(DCT('description'))),
      creators: iris(all(DCT('creator'))),
      contributors: iris(all(DCT('contributor'))),
      created: text(one(DCT('created'))),
      modified: text(one(DCT('modified'))),
      license: iris(all(DCT('license')))[0] ?? null,
      website: iris(all(SCHEMA('url')))[0] ?? null,
      sameAs: iris(all(SCHEMA('sameAs'))),
      operatingSystems: literals(all(SCHEMA('operatingSystem'))),
      frameworks: iris(all(SSTIM('implementsFramework'))),
      protocols: iris(all(SSTIM('implementsProtocol'))),
      parts: iris(all(DCT('hasPart'))),
      partOf: iris(all(DCT('isPartOf')))[0] ?? null,
      sources: iris(all(DCT('source'))),
      seeAlso: iris(all(RDFS('seeAlso'))),
      isSoftwareAgent: own.some(quad => quad.predicate.value === RDF('type').value && quad.object.value === PROV('SoftwareAgent').value),
      quads: own,
    }
  }).sort((a, b) => (a.label ?? a.iri).localeCompare(b.label ?? b.iri))
}

/** The record's own statements as Turtle, with the repository's prefixes. */
export function recordTurtle(record) {
  const used = new Set()
  const consider = (value) => {
    for (const [prefix, base] of Object.entries(PREFIXES)) {
      if (value.startsWith(base)) used.add(prefix)
    }
  }
  for (const quad of record.quads) {
    for (const term of [quad.subject, quad.predicate, quad.object]) {
      if (term.termType === 'NamedNode') consider(term.value)
      if (term.termType === 'Literal' && term.datatype) consider(term.datatype.value)
    }
  }
  // Keep only prefixes a term actually uses, longest base first, so the
  // output reads like the committed file rather than a full prefix table.
  const prefixes = Object.fromEntries(Object.entries(PREFIXES)
    .filter(([prefix]) => used.has(prefix))
    .filter(([prefix, base]) => !['biosyncare', 'bsclab'].includes(prefix) || record.quads.some(quad =>
      quad.object.termType === 'NamedNode' && quad.object.value.startsWith(base) && quad.object.value !== base)))
  let output = ''
  const writer = new Writer({ prefixes })
  writer.addQuads(record.quads.map(quad => DataFactory.quad(quad.subject, quad.predicate, quad.object)))
  writer.end((error, result) => {
    if (error) throw error
    output = result
  })
  return output
}
