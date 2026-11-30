// Draw a proposal beside the authoritative graph without letting it into it.
//
// A draft (draftLink.js) is plain Turtle from a link, so everything here treats
// it as untrusted and keeps it apart:
//
// - It is parsed into its own store, in its own named graph (DRAFT_GRAPH_IRI),
//   and never added to the store the navigator, SPARQL and the default graph
//   read (CLAUDE.md §5.5).
// - graph.js reads most patterns inside one named graph, so a draft that hangs
//   a new class under an existing one would draw no edge if it were simply
//   added as another graph. The draft is therefore projected on its own, over a
//   context of the types and labels of the existing things it mentions, and
//   only what that projection adds is merged into the view.
// - Existing nodes keep their authoritative data. A draft that restates one is
//   marked as proposing a change, and what it proposes is listed separately,
//   so a link can never make SSTIM's own text read differently.
// - Every node and edge the draft introduces is marked `proposed`, and only
//   web IRIs are admitted, because the panel turns IRIs and sources into links.
//
// Pure apart from N3 and the `build` function the caller passes, which is
// graph.js's buildGraphElements in the app and a stub in the tests.

import { DataFactory, Parser, Store } from 'n3'
import { DCT, DRAFT_GRAPH_IRI, PREFIXES, RDF, RDFS, SKOS, toCurie } from '../../rdf/namespaces.js'

const { namedNode, quad: makeQuad } = DataFactory

/** More statements than any one proposal needs, and few enough to stay fast. */
export const MAX_DRAFT_QUADS = 4000

// What an existing thing a draft mentions contributes to the draft's own
// projection: enough for graph.js to recognise it and name it, nothing that
// could draw an edge the draft did not state.
const CONTEXT_PREDICATES = [
  RDF('type'), RDFS('label'), SKOS('prefLabel'), DCT('title'), SKOS('notation'), SKOS('inScheme'),
]

const WEB_IRI = /^https?:\/\/[^\s<>"{}|\\^`]+$/i

/**
 * Parse a draft's Turtle. Plain Turtle only, so a draft cannot name a graph of
 * its own; every statement lands in the draft graph.
 *
 * @param {string} turtle
 * @returns {{ store: import('n3').Store, quads: import('n3').Quad[] }} the
 *   store, and the statements in document order
 */
export function parseDraft(turtle) {
  let parsed
  try {
    parsed = new Parser({ format: 'text/turtle' }).parse(turtle)
  } catch (error) {
    throw new Error(`The proposal's Turtle could not be read: ${error.message}`)
  }
  if (parsed.length > MAX_DRAFT_QUADS) {
    throw new Error(`This proposal has ${parsed.length} statements; a link carries at most ${MAX_DRAFT_QUADS}.`)
  }
  const store = new Store()
  const quads = parsed.map((q) => makeQuad(q.subject, q.predicate, q.object, DRAFT_GRAPH_IRI))
  store.addQuads(quads)
  return { store, quads }
}

/**
 * The store the draft is projected from: its own statements, plus the types and
 * labels of the existing things it mentions.
 *
 * @param {import('n3').Store} baseStore the authoritative store, read only
 * @param {import('n3').Store} draftStore
 */
export function draftContextStore(baseStore, draftStore) {
  const context = new Store()
  const mentioned = new Set()
  for (const q of draftStore.getQuads(null, null, null, null)) {
    context.addQuad(makeQuad(q.subject, q.predicate, q.object, DRAFT_GRAPH_IRI))
    if (q.subject.termType === 'NamedNode') mentioned.add(q.subject.value)
    if (q.object.termType === 'NamedNode') mentioned.add(q.object.value)
  }
  for (const iri of mentioned) {
    for (const predicate of CONTEXT_PREDICATES) {
      for (const q of baseStore.getQuads(namedNode(iri), predicate, null, null)) {
        context.addQuad(makeQuad(q.subject, q.predicate, q.object, DRAFT_GRAPH_IRI))
      }
    }
  }
  // graph.js draws the concept hierarchy from skos:narrower alone, so a draft
  // that states only skos:broader would hang its concept nowhere. This inverse
  // exists only in the projection.
  for (const q of draftStore.getQuads(null, SKOS('broader'), null, null)) {
    context.addQuad(makeQuad(q.object, SKOS('narrower'), q.subject, DRAFT_GRAPH_IRI))
  }
  return context
}

/** One identity per drawn relation, independent of how either build numbered it. */
export function edgeKey(data) {
  return `${data.source}|${data.target}|${data.kind}|${data.iri ?? data.label ?? ''}`
}

function webOnly(values) {
  return Array.isArray(values) ? values.filter((value) => typeof value === 'string' && WEB_IRI.test(value)) : values
}

function safeDraftData(data) {
  const out = { ...data }
  if ('sourceLinks' in out) out.sourceLinks = webOnly(out.sourceLinks)
  if ('sources' in out) out.sources = webOnly(out.sources)
  if (Array.isArray(out.externalParents)) {
    out.externalParents = out.externalParents.filter((parent) => WEB_IRI.test(parent?.iri ?? ''))
  }
  return out
}

/**
 * Merge a draft's projection into the authoritative elements.
 *
 * @param {Array<{ data: object }>} baseElements
 * @param {Array<{ data: object }>} draftElements the draft's own projection
 * @param {import('n3').Store} draftStore
 * @returns {{ elements: Array<{ data: object }>, newIds: Set<string>, changedIds: Set<string> }}
 */
export function mergeDraftElements(baseElements, draftElements, draftStore) {
  const baseNodeIds = new Set()
  const baseEdgeKeys = new Set()
  for (const element of baseElements) {
    if (element.data?.source) baseEdgeKeys.add(edgeKey(element.data))
    else if (element.data?.id) baseNodeIds.add(element.data.id)
  }

  const subjects = new Set()
  const statedPairs = new Set()
  for (const q of draftStore.getQuads(null, null, null, null)) {
    if (q.subject.termType !== 'NamedNode') continue
    subjects.add(q.subject.value)
    if (q.object.termType === 'NamedNode') {
      statedPairs.add(`${q.subject.value}|${q.object.value}`)
      statedPairs.add(`${q.object.value}|${q.subject.value}`)
    }
  }

  const changedIds = new Set([...subjects].filter((id) => baseNodeIds.has(id)))
  const newIds = new Set()
  const added = []
  for (const element of draftElements) {
    const data = element.data
    if (!data || data.source || baseNodeIds.has(data.id)) continue
    if (!WEB_IRI.test(data.iri ?? data.id ?? '')) continue
    newIds.add(data.id)
    added.push({ data: safeDraftData({ ...data, proposed: 'new' }) })
  }

  const exists = (id) => baseNodeIds.has(id) || newIds.has(id)
  let counter = 0
  for (const element of draftElements) {
    const data = element.data
    if (!data?.source || baseEdgeKeys.has(edgeKey(data))) continue
    if (!exists(data.source) || !exists(data.target)) continue
    if (data.iri && !WEB_IRI.test(data.iri)) continue
    const touchesNew = newIds.has(data.source) || newIds.has(data.target)
    const stated = statedPairs.has(`${data.source}|${data.target}`) || (data.iri && subjects.has(data.iri))
    if (!touchesNew && !stated) continue
    added.push({ data: safeDraftData({ ...data, id: `draft_edge_${counter}`, proposed: 'new' }) })
    counter += 1
  }

  const elements = baseElements.map((element) => (changedIds.has(element.data?.id)
    ? { ...element, data: { ...element.data, proposed: 'changed' } }
    : element))
  return { elements: [...elements, ...added], newIds, changedIds }
}

function predicateLabel(baseStore, predicate) {
  const labels = baseStore.getObjects(namedNode(predicate), RDFS('label'), null)
  const label = labels.find((term) => term.language === 'en') ?? labels[0]
  if (label) return label.value
  const local = predicate.split(/[#/]/).pop() ?? predicate
  return local.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

/**
 * Edges for the draft's own statements between two drawn nodes that nothing
 * else connects yet.
 *
 * graph.js draws a vocabulary concept's facets (its modality, mechanism,
 * engagement mode) for no concept, so a proposed technique would otherwise
 * arrive showing only its type, with the statements that place it hidden in
 * the panel. What a proposal says about where its entry sits is the thing its
 * reader came to judge, so the overlay draws it, labelled by the property.
 * Types are left to graph.js, which already draws the ones it can.
 *
 * @param {Array<{ data: object }>} elements the merged elements
 * @param {import('n3').Quad[]} quads the draft's statements
 * @param {import('n3').Store} baseStore for property labels
 */
export function statementEdges(elements, quads, baseStore) {
  const nodeIds = new Set()
  const connected = new Set()
  for (const element of elements) {
    if (element.data?.source) connected.add(`${element.data.source}|${element.data.target}`)
    else if (element.data?.id) nodeIds.add(element.data.id)
  }
  const edges = []
  for (const q of quads) {
    if (q.subject.termType !== 'NamedNode' || q.object.termType !== 'NamedNode') continue
    if (q.predicate.equals(RDF('type'))) continue
    const source = q.subject.value
    const target = q.object.value
    const predicate = q.predicate.value
    if (source === target || !nodeIds.has(source) || !nodeIds.has(target)) continue
    if (!WEB_IRI.test(predicate)) continue
    if (connected.has(`${source}|${target}`) || connected.has(`${target}|${source}`)) continue
    connected.add(`${source}|${target}`)
    edges.push({ data: {
      id: `draft_statement_${edges.length}`,
      source,
      target,
      kind: 'catalogRelation',
      label: predicateLabel(baseStore, predicate),
      iri: predicate,
      proposed: 'new',
    } })
  }
  return edges
}

/** A CURIE or a full IRI, as a full IRI, or '' when it is neither. */
export function expandIri(value) {
  if (typeof value !== 'string' || !value) return ''
  if (WEB_IRI.test(value)) return value
  const colon = value.indexOf(':')
  if (colon <= 0) return ''
  const base = PREFIXES[value.slice(0, colon)]
  return base ? base + value.slice(colon + 1) : ''
}

function describeTerm(term) {
  if (term.termType === 'Literal') {
    return term.language ? `“${term.value}” @${term.language}` : `“${term.value}”`
  }
  if (term.termType === 'BlankNode') return '(unnamed node)'
  return toCurie(term.value)
}

/**
 * What a draft says about each node it introduces or changes, in document
 * order, ready to list as text.
 */
export function draftStatements(quads, ids) {
  const statements = new Map()
  for (const q of quads) {
    if (q.subject.termType !== 'NamedNode' || !ids.has(q.subject.value)) continue
    if (!statements.has(q.subject.value)) statements.set(q.subject.value, [])
    statements.get(q.subject.value).push({
      predicate: toCurie(q.predicate.value),
      object: describeTerm(q.object),
    })
  }
  return statements
}

/**
 * Everything the navigator needs to show a draft.
 *
 * @param {{ baseStore: import('n3').Store, baseElements: Array, draft: object,
 *           build: (store: import('n3').Store) => Promise<Array> }} input
 */
export async function overlayDraft({ baseStore, baseElements, draft, build }) {
  const { store: draftStore, quads } = parseDraft(draft.turtle)
  const draftElements = await build(draftContextStore(baseStore, draftStore))
  const merged = mergeDraftElements(baseElements, draftElements, draftStore)
  const { newIds, changedIds } = merged
  const elements = [...merged.elements, ...statementEdges(merged.elements, quads, baseStore)]

  // Everything the proposal touches has to be on screen when it arrives,
  // whichever layer it lives in: a catalog record it maps, an agent it names.
  const touched = new Set([...newIds, ...changedIds])
  for (const element of elements) {
    if (!element.data?.source || !element.data.proposed) continue
    touched.add(element.data.source)
    touched.add(element.data.target)
  }

  // What the view folds around: the new things, or, for a draft that only
  // changes existing ones, those.
  const seeds = new Set(newIds.size ? newIds : changedIds)
  const inDocumentOrder = [...new Set(quads.map((q) => q.subject.value))]
  const selectIri = expandIri(draft.select)
  const primaryId = (selectIri && (newIds.has(selectIri) || changedIds.has(selectIri)) ? selectIri : null) ??
    inDocumentOrder.find((id) => newIds.has(id)) ??
    inDocumentOrder.find((id) => changedIds.has(id)) ??
    null

  return {
    elements,
    info: {
      title: draft.title,
      why: draft.why,
      turtle: draft.turtle,
      depth: draft.depth,
      select: draft.select,
      newIds,
      changedIds,
      seeds,
      touched,
      primaryId,
      statements: draftStatements(quads, new Set([...newIds, ...changedIds])),
      newEdgeCount: elements.filter((element) => element.data?.source && element.data.proposed).length,
    },
  }
}
