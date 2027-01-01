// Canonical public nomenclature for the SSTIM ecosystem pages. Keep these
// definitions in one place so the dedicated Ecosystem page and the shorter
// About-page explanation cannot drift into different architectures.

export const SSTIM_ECOSYSTEM_DEFINITION =
  'SSTIM is an open, evolving reference for stimuli and sensory stimulation, ' +
  'connecting scientific knowledge, technology and AI through shared meanings, ' +
  'evidence-aware descriptions and persistent identifiers. Its current formal ' +
  'foundation is a modular ontology and vocabulary. The wider SSTIM ecosystem ' +
  'also includes reference tools, its independent Community Group and related ' +
  'applications and initiatives, whether or not they adopt SSTIM.'

export const ARCHITECTURE_ENTITIES = [
  {
    id: 'sstim',
    name: 'SSTIM',
    tag: 'Open, evolving knowledge reference',
    color: 'var(--app-visual)',
    body:
      'A living scientific and technical reference: its present implementation ' +
      'includes a modular RDF vocabulary, shared identifiers, provenance-aware ' +
      'descriptions, validation profiles and citable releases.',
  },
  {
    id: 'workbench',
    name: 'SSTIM Workbench',
    tag: 'Non-normative reference software',
    color: 'var(--app-accent)',
    mark: 'bsclab',
    body:
      'The executable environment you are using now. Graph Navigator, Patch Studio, ' +
      'the SPARQL workbench, presets, and supporting engines exercise SSTIM without ' +
      'making Workbench behavior normative.',
  },
  {
    id: 'tools',
    name: 'SSTIM tools for developers and AI',
    tag: 'Open packages and services',
    color: 'var(--app-accent)',
    body:
      'Python and JavaScript packages that find SSTIM terms and check descriptions against ' +
      'its profiles, and an MCP server that gives AI assistants released SSTIM terms with ' +
      'their definitions and sources. The server runs locally or as a hosted, read-only ' +
      'service, with plugins for ChatGPT and Claude. None of these tools can change SSTIM itself.',
  },
  {
    id: 'community-group',
    name: 'W3C Sensory Stimulation Vocabulary Community Group',
    tag: 'Open community',
    color: 'var(--app-control)',
    body:
      'The independent open forum in which SSTIM is developed. It is part of the SSTIM ' +
      'ecosystem; Community Group work is not a W3C Recommendation or W3C-endorsed technology.',
  },
  {
    id: 'biosyncare',
    name: 'BioSynCare',
    tag: 'Separate commercial application',
    color: 'var(--app-haptic)',
    mark: 'biosyncare',
    body:
      'A separate application with its own private code, catalog, and data. BioSynCare ' +
      'adopts and contributes to SSTIM, supports the development of SSTIM and SSTIM ' +
      'Workbench, participates in the SSTIM ecosystem, and has an application-centered ' +
      'ecosystem that overlaps with it.',
  },
  {
    id: 'music',
    name: 'music',
    tag: 'Separate open-source Python package',
    color: 'var(--app-visual)',
    body:
      'Synthesizes sound sample by sample, from musical notes and singing to auditory stimuli ' +
      'such as binaural beats and isochronic tones. It writes its stimuli and sessions as SSTIM ' +
      'descriptions and renders them back as sound. It is based on the MASS framework and ' +
      'maintained by Renato Fabbri, who also maintains SSTIM.',
  },
  {
    id: 'podcast',
    name: 'BioSynCare & SSTIM — Sensory Stimulation',
    tag: 'Podcast',
    color: 'var(--app-control)',
    body:
      'Short conversations between two AI voices about what sensory stimulation is, why its ' +
      'evidence is mixed, and how SSTIM and BioSynCare approach it. Produced by Renato Fabbri, ' +
      'founder of BioSynCare and co-chair of the Community Group. It is not a publication of ' +
      'the Community Group or W3C.',
  },
]

// These labels are deliberately non-exclusive. An entry may adopt, interoperate
// with, contribute to, and support SSTIM at the same time.
export const SSTIM_RELATIONSHIPS = [
  {
    id: 'adopts',
    label: 'Adopts SSTIM',
    description:
      'Public evidence shows use of named SSTIM terms, identifiers, profiles, or formats.',
  },
  {
    id: 'interoperates',
    label: 'Interoperates with SSTIM',
    description:
      'A documented mapping, import/export path, or adapter targets a named SSTIM release or profile.',
  },
  {
    id: 'contributes',
    label: 'Contributes to SSTIM',
    description:
      'Documented work contributes to the specification, vocabulary, documentation, interoperability work, or shared identifiers.',
  },
  {
    id: 'supports',
    label: 'Supports SSTIM',
    description:
      'Documented funding, hosting, advocacy, outreach, institutional, or research support.',
  },
  {
    id: 'referenced',
    label: 'Referenced by SSTIM',
    description:
      'SSTIM cites, describes, or maps the entry without implying participation, support, or adoption.',
  },
  {
    id: 'none-recorded',
    label: 'No SSTIM relationship recorded',
    description:
      'The entry belongs to the wider sensory-stimulation field, but this directory records no more specific SSTIM relationship.',
  },
]

export const DOMAIN_REVIEW_STATUSES = [
  {
    id: 'reviewed',
    label: 'Reviewed as sensory stimulation',
    description:
      'Public evidence was reviewed against SSTIM\'s operational domain definition. This is classification, not endorsement.',
  },
  {
    id: 'candidate',
    label: 'Candidate — review pending',
    description:
      'Public information suggests relevance to sensory stimulation, but classification has not yet been completed.',
  },
  {
    id: 'related',
    label: 'Related initiative',
    description:
      'Relevant standards, datasets, research infrastructure, communities, or other work that is not itself a stimulation-delivery implementation.',
  },
]

export const DIRECTORY_ENTRIES = [
  {
    id: 'biosyncare',
    name: 'BioSynCare',
    kind: 'Commercial sensory-stimulation application',
    relationships: ['adopts', 'contributes', 'supports'],
    reviewStatus: 'reviewed',
    summary:
      'A separate closed-source application in the SSTIM ecosystem: it adopts SSTIM, ' +
      'contributes to it, and supports the development of SSTIM and SSTIM Workbench. Its ' +
      'private application code, catalog, and user data remain outside SSTIM Workbench.',
  },
]
