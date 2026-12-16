// One canonical profile object per implementation, and every view of it.
//
// The profile page, the showcase, the JSON-LD in the page head, the status
// ladder, the relationship map and the code examples all read the object
// `buildProfile` returns. It combines two sources that stay distinguishable
// all the way to the screen:
//
//   record    SSTIM's committed implementation record (implementationRecords.js)
//   reported  what the product's owner publishes, quoted (productProfiles.js)
//
// Pure, so it runs at prerender time and in tests alike.

import { applicationRoute, canonicalPageUrl } from '../../config/applicationUrls.js'
import { SCHEMA, toCurie } from '../../rdf/namespaces.js'
import { IMPLEMENTATION_BASE } from './implementationRecords.js'

const STORE_HOSTS = [
  ['apps.apple.com', 'App Store'],
  ['play.google.com', 'Google Play'],
]

/**
 * The Graph Navigator fragment for an IRI, written as the w3id rules write it:
 * a CURIE, and for a namespace's own root (`.../framework/bsc`,
 * `.../implementation/biosyncare`) the prefix with an empty local part.
 */
export function graphFragment(iri) {
  const curie = toCurie(iri)
  if (curie !== iri) return curie
  const root = toCurie(`${iri}/`)
  return root !== `${iri}/` ? root : iri
}

/** A Graph Navigator link. Fragments are resolved by the graph, not by the page. */
export function graphHref(iri, { layer = null } = {}) {
  return `${applicationRoute('/graph/')}${layer ? `?layer=${layer}` : ''}#${graphFragment(iri)}`
}

/** The Workbench page of an implementation. */
export function profileRoute(path) {
  return applicationRoute(`/implementation/${path}/`)
}

function storeLabel(url) {
  try {
    const host = new URL(url).hostname
    return STORE_HOSTS.find(([name]) => host === name)?.[1] ?? host
  } catch {
    return url
  }
}

function resolveTerm(iri, terms) {
  if (!iri) return null
  const known = terms?.[iri] ?? {}
  return {
    iri,
    curie: toCurie(iri),
    label: known.label ?? toCurie(iri),
    definition: known.definition ?? null,
    origin: known.origin ?? 'sstim',
    graph: graphHref(iri),
  }
}

function resolveItems(items, terms) {
  return (items ?? []).map(item => ({ ...item, term: resolveTerm(item.term, terms) }))
}

/**
 * @param {object} record from parseImplementationRecords
 * @param {object|null} reported from productProfiles.js
 * @param {object} context terms (IRI → {label, definition, origin}), labels for
 *   frameworks, protocols and parts, the build-time validation result, and the
 *   directory entry naming this product, if any
 */
// The schema.org type a record states, for its kind label and its JSON-LD.
// Any product, device or engine can be an implementation (ADR 0073), so a
// device must not be described to search engines as software.
const KIND_LABELS = { SoftwareApplication: 'Software application', Product: 'Product or device', Thing: 'Implementation' }
export function schemaType(record) {
  if (record.types.includes(SCHEMA('SoftwareApplication').value)) return 'SoftwareApplication'
  if (record.types.includes(SCHEMA('Product').value)) return 'Product'
  return 'Thing'
}

export function buildProfile(record, reported, { terms = {}, labels = {}, validation = null, directoryEntry = null } = {}) {
  const label = (iri) => labels[iri] ?? terms[iri]?.label ?? toCurie(iri)
  const stores = record.sameAs.map(url => ({ url, label: storeLabel(url) }))
  const organization = reported?.organization ?? (record.contributors[0]
    ? { name: labels[record.contributors[0]] ?? null, iri: record.contributors[0], url: null }
    : null)

  return {
    iri: record.iri,
    path: record.path,
    label: record.label,
    description: record.description,
    kind: KIND_LABELS[schemaType(record)],
    schemaType: schemaType(record),
    organization: organization && { ...organization, graph: graphHref(organization.iri, { layer: 'ecosystem' }) },
    website: record.website,
    stores,
    platforms: record.operatingSystems,
    frameworks: record.frameworks.map(iri => ({ iri, label: label(iri), graph: graphHref(iri) })),
    protocols: record.protocols.map(iri => ({ iri, label: label(iri), graph: graphHref(iri) })),
    parts: record.parts.map(iri => ({ iri, label: label(iri), path: iri.slice(IMPLEMENTATION_BASE.length) })),
    partOf: record.partOf && { iri: record.partOf, label: label(record.partOf), path: record.partOf.slice(IMPLEMENTATION_BASE.length) },
    sources: record.sources,
    seeAlso: record.seeAlso,
    created: record.created,
    modified: record.modified,
    license: record.license,
    turtle: record.turtle ?? null,
    validation,
    directoryEntry,
    links: {
      iri: record.iri,
      page: profileRoute(record.path),
      graph: graphHref(record.iri),
      turtle: record.iri,
      jsonld: record.iri,
    },
    reported: reported && {
      ...reported,
      modalities: resolveItems(reported.modalities, terms),
      techniques: resolveItems(reported.techniques, terms),
      capabilities: resolveItems(reported.capabilities, terms),
    },
  }
}

/**
 * The six things a reader may mean by "represented in SSTIM", kept apart
 * (ADR 0075). States: done, partial, pending, none.
 */
export function statusLadder(profile) {
  const reported = profile.reported
  const conforms = profile.validation?.conforms === true
  return [
    {
      id: 'listed',
      title: 'Listed from a public source',
      state: profile.directoryEntry ? 'done' : 'none',
      text: profile.directoryEntry
        ? 'In the sensory stimulation directory, from a public source.'
        : 'Not listed in the directory.',
    },
    {
      id: 'owner',
      title: 'Product information from its owner',
      state: reported ? (reported.review.state === 'reviewed' ? 'done' : 'pending') : 'none',
      text: reported
        ? `${reported.review.label}. Quoted from the owner’s public documentation, checked ${reported.checked}.`
        : 'No owner-published profile has been compiled, and no owner review is recorded.',
    },
    {
      id: 'structured',
      title: 'Structured record in SSTIM',
      state: 'partial',
      text: 'An identity record with a persistent identifier: name, description, platforms, links and any framework. SSTIM cannot yet state which techniques a product delivers (ADR 0072, proposed).',
    },
    {
      id: 'validated',
      title: 'Validated technical conformance',
      state: conforms ? 'partial' : 'none',
      text: conforms
        ? 'The record conforms to SSTIM’s implementation shape, checked when this page was built. No output of the product itself has been validated against an SSTIM profile.'
        : 'No validation result is available.',
    },
    {
      id: 'integration',
      title: 'Independently demonstrated integration',
      state: 'none',
      text: 'None recorded. No independent party has demonstrated an exchange with this product through SSTIM.',
    },
    {
      id: 'evidence',
      title: 'Scientific evidence of product outcomes',
      state: 'none',
      text: 'SSTIM holds no evidence assessment of this product. Its evidence records assess techniques, never a product.',
    },
  ]
}

/** Nodes and edges for the compact relationship map. Only recorded or quoted links. */
export function relationshipGraph(profile) {
  const nodes = [{ id: profile.iri, label: profile.label, group: 'product', href: profile.links.graph, basis: 'record' }]
  const edges = []
  const add = (node, relation, basis) => {
    if (!nodes.some(existing => existing.id === node.id)) nodes.push({ ...node, basis })
    edges.push({ from: profile.iri, to: node.id, relation, basis })
  }
  if (profile.organization) {
    add({ id: profile.organization.iri, label: profile.organization.name ?? toCurie(profile.organization.iri), group: 'organization', href: profile.organization.graph }, 'responsible organization', 'record')
  }
  for (const framework of profile.frameworks) {
    add({ id: framework.iri, label: framework.label, group: 'framework', href: framework.graph }, 'implements framework', 'record')
  }
  if (profile.partOf) add({ id: profile.partOf.iri, label: profile.partOf.label, group: 'product', href: graphHref(profile.partOf.iri) }, 'component of', 'record')
  for (const part of profile.parts) add({ id: part.iri, label: part.label, group: 'product', href: graphHref(part.iri) }, 'has component', 'record')
  for (const platform of profile.platforms) {
    add({ id: `platform:${platform}`, label: platform, group: 'platform', href: null }, 'runs on', 'record')
  }
  for (const item of profile.reported?.modalities ?? []) {
    if (item.term) add({ id: item.term.iri, label: item.term.label, group: 'modality', href: item.term.graph }, 'uses modality', 'reported')
  }
  for (const item of profile.reported?.techniques ?? []) {
    if (item.term) add({ id: item.term.iri, label: item.term.label, group: item.term.origin === 'framework' ? 'framework-technique' : 'technique', href: item.term.graph }, item.match === 'same' ? 'documents technique' : 'documents, nearest term', 'reported')
  }
  return { nodes, edges }
}

/** Schema.org JSON-LD for the profile page: identity from the record only. */
export function profileJsonLd(profile, pathname) {
  const pageUrl = canonicalPageUrl(pathname)
  const software = profile.schemaType === 'SoftwareApplication'
  const maker = profile.organization?.name
    ? { '@type': 'Organization', '@id': profile.organization.iri, name: profile.organization.name }
    : null
  const application = {
    '@type': profile.schemaType,
    '@id': profile.iri,
    name: profile.label,
    description: profile.description,
    identifier: profile.iri,
    ...(profile.website ? { url: profile.website } : {}),
    ...(profile.stores.length ? { sameAs: profile.stores.map(store => store.url) } : {}),
    ...(software && profile.platforms.length ? { operatingSystem: profile.platforms.join(', ') } : {}),
    // schema.org gives software an author and a product a manufacturer.
    ...(maker ? { [software || profile.schemaType === 'Thing' ? 'author' : 'manufacturer']: maker } : {}),
    ...(profile.license ? { license: profile.license } : {}),
    ...(profile.partOf ? { isPartOf: { '@id': profile.partOf.iri } } : {}),
  }
  const page = {
    '@type': 'WebPage',
    ...(pageUrl ? { '@id': pageUrl, url: pageUrl } : {}),
    name: `${profile.label}: product profile`,
    mainEntity: { '@id': profile.iri },
    isPartOf: { '@type': 'WebSite', name: 'SSTIM Workbench' },
  }
  return { '@context': 'https://schema.org', '@graph': [page, application] }
}

/**
 * The profile as plain statements, each with its basis, the way an assistant
 * reading the page meets it. Nothing here is new: it is the page, flattened.
 */
export function profileDigest(profile) {
  const reported = profile.reported
  const lines = [
    `${profile.label} (${profile.kind.toLowerCase()})`,
    `Identifier: ${profile.iri}`,
    '',
    'Recorded by SSTIM:',
    ...(profile.platforms.length ? [`- Platforms: ${profile.platforms.join(', ')}`] : []),
    ...(profile.website ? [`- Website: ${profile.website}`] : []),
    ...(profile.organization ? [`- Responsible organization: ${profile.organization.name ?? profile.organization.iri}`] : []),
    ...profile.frameworks.map(framework => `- Implements framework: ${framework.label} (${framework.iri})`),
  ]
  if (reported) {
    lines.push(
      '',
      `Reported by the product (quoted from ${reported.sourceDocument.url}, checked ${reported.checked}):`,
      `- Senses: ${reported.modalities.map(item => `${item.label} (${item.term?.curie ?? 'no SSTIM term'})`).join(', ')}`,
      ...reported.techniques.map(item => `- Technique: ${item.label} = ${item.term ? `${item.term.curie}${item.match === 'same' ? '' : ', nearest term'}` : 'no SSTIM term yet'}`),
      `- Scope: “${reported.scope.quote}”`,
      '',
      `Review: ${reported.review.label}.`,
    )
  }
  lines.push(
    '',
    'Not established by SSTIM: which techniques the product delivers, any independent integration, any outcome evidence.',
  )
  return lines.join('\n')
}

/** Serialize JSON-LD for a script element in the head. */
export function jsonLdScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

/** Code a developer can run unchanged against the live identifier. */
export function developerExamples(profile) {
  const iri = profile.iri
  return [
    {
      id: 'curl',
      label: 'Command line',
      language: 'shell',
      note: 'Ask the persistent identifier for JSON-LD. It redirects to the record SSTIM publishes.',
      code: `curl -sL -H 'Accept: application/ld+json' ${iri}`,
    },
    {
      id: 'javascript',
      label: 'JavaScript',
      language: 'javascript',
      note: 'Runs in a browser or in Node.js 18 or later. The served document holds every implementation record; pick this one by its identifier.',
      code: [
        `const iri = '${iri}'`,
        `const response = await fetch(iri, { headers: { Accept: 'application/ld+json' } })`,
        `const record = (await response.json())['@graph'].find(node => node.id === iri)`,
        `console.log(record.label, record['schema:operatingSystem'])`,
      ].join('\n'),
    },
    {
      id: 'python',
      label: 'Python',
      language: 'python',
      note: 'Uses rdflib, which the sstim package already depends on. The query finds every recorded product available on the web and on a mobile platform.',
      code: [
        'from rdflib import Graph',
        '',
        `records = Graph().parse("${iri}", format="turtle")`,
        'query = """',
        'PREFIX sstim: <https://w3id.org/sstim#>',
        'PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>',
        'PREFIX schema: <https://schema.org/>',
        'SELECT ?product ?name WHERE {',
        '  ?product a sstim:SensoryStimulationImplementation ;',
        '           rdfs:label ?name ;',
        '           schema:operatingSystem "Web" .',
        '  FILTER EXISTS { ?product schema:operatingSystem ?os . FILTER(?os IN ("iOS", "Android")) }',
        '}"""',
        'for product, name in records.query(query):',
        '    print(name, product)',
      ].join('\n'),
    },
    {
      id: 'terms',
      label: 'Map a feature to SSTIM',
      language: 'python',
      note: 'The sstim package searches SSTIM’s released vocabulary, the step a product owner takes to name each feature with a shared term.',
      code: [
        'import sstim',
        '',
        'for match in sstim.search("isochronic", limit=3):',
        '    print(match.curie, match.label)',
      ].join('\n'),
    },
  ]
}
