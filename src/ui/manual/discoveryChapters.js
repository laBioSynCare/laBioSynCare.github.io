import { ghBlob } from '../externalLinks.js'
import { CONCEPT_DOI, doiUrl } from '../entrance/releaseMetadata.js'

export const toolsChapter = {
  id: 'tools',
  title: 'Choose an SSTIM tool',
  short: 'Find the right browser tool, Python or npm package, API, or AI integration for your task.',
  audience: 'Explorer · educator · researcher · developer',
  level: 'Browser, terminal or AI client',
  intro: 'Start with what you want to learn or make. SSTIM is a living reference for sensory stimulation. The Workbench, packages and AI integrations give you different ways to use its shared terms, definitions and examples.',
  examples: [
    {
      title: 'Explore a concept or teach the basics',
      goal: 'See how sensory modalities, techniques, signals and frequency bands relate.',
      steps: [
        'In Graph Navigator, search for binaural beats or a sensory modality. Open a term and follow its relationships, definition and source.',
        'Use the generated OWL and SKOS references to read definitions and browse classes, properties and controlled terms. SPARQL lets you ask your own questions over the Workbench’s loaded graphs.',
      ],
      links: [
        { label: 'Graph Navigator', href: '/graph/' },
        { label: 'SPARQL', href: '/sparql/' },
        { label: 'OWL reference', href: '/ontology/docs/' },
        { label: 'SKOS vocabulary', href: '/ontology/docs/vocab/' },
      ],
    },
    {
      title: 'Compare how published studies describe stimuli',
      goal: 'Inspect the source methods for auditory, visual, tactile or multimodal stimulation.',
      steps: [
        'Filter the published protocols by sense or species. Compare reported timing, levels, measurement locations, schedules and study arms.',
        'Follow the original paper for the method. Use the ontology guide to choose a profile for your own stimulus, protocol or session data.',
      ],
      links: [
        { label: 'Published protocols', href: '/protocols/' },
        { label: 'Ontology guide', href: '/manual/ontology/' },
      ],
    },
    {
      title: 'Preview an audiovisual patch or inspect a preset',
      goal: 'See how the Workbench represents playable examples and patch parameters.',
      steps: [
        'Open Patch Studio to author, preview and exchange Workbench patches. Open Presets to read public reference records with provenance and evidence links.',
        'Use the Workbench guide for graph annotations and local observation notes. The Workbench is reference software for exploration and authoring.',
      ],
      links: [
        { label: 'Patch Studio', href: '/creator/' },
        { label: 'Reference presets', href: '/presets/' },
        { label: 'Workbench guide', href: '/manual/workbench/' },
      ],
    },
    {
      title: 'Exchange an auditory stimulus with an audio renderer',
      goal: 'See how a separate Python library turns a supported SSTIM description into an audio render.',
      steps: [
        'Use the music package’s SSTIM examples to write and validate an auditory stimulus description, then render it with that package.',
        'Inspect which fields use shared SSTIM terms and which record engine-specific settings in the music package’s namespace. Keep empirical delivery and session observations in a separate record.',
      ],
      links: [
        { label: 'SSTIM examples in music', href: 'https://ttm.github.io/music/sstim.html' },
        { label: 'Python guide', href: '/manual/python/' },
      ],
    },
    {
      title: 'Validate Turtle and automate research metadata',
      goal: 'Choose a client and a validation profile for your files or application.',
      steps: [
        'Install sstim from PyPI for the Python API and CLI, including Full-profile SHACL-SPARQL validation. Use its stimulus and session builders from Python tools such as PsychoPy or Lab Streaming Layer.',
        'Install @sstim/core from npm for the JavaScript API and CLI. Use it with Node or a bundled browser app, and use Python for complete Full-profile SHACL validation.',
        'For a quick start in a browser, open the cookbook notebook in Colab. Install the two CLI packages in separate environments if you need both commands named sstim.',
      ],
      links: [
        { label: 'Python guide', href: '/manual/python/' },
        { label: 'sstim on PyPI', href: 'https://pypi.org/project/sstim/' },
        { label: 'JavaScript guide', href: '/manual/javascript/' },
        { label: '@sstim/core on npm', href: 'https://www.npmjs.com/package/@sstim/core' },
        { label: 'Cookbook in Colab', href: 'https://colab.research.google.com/github/w3c-cg/sstim/blob/main/examples/cookbook/sstim-cookbook.ipynb' },
      ],
    },
    {
      title: 'Connect an AI assistant to published definitions',
      goal: 'Give an assistant exact term identifiers, definitions, mappings and release information.',
      steps: [
        'Use SSTIM Reference from ChatGPT’s plugin directory or the Claude directory, add the hosted endpoint as a custom connector, or use the SSTIM marketplace in Claude Code.',
        'Install @sstim/mcp for a local stdio connection. Its tools include release comparison and Turtle validation. Public issue submission requires explicit approval of the text and operator configuration.',
        'Use the Concept Reference API directly if you need the same released term records in your own search or documentation tool.',
      ],
      links: [
        { label: 'MCP and AI client setup', href: '/manual/mcp/' },
        { label: '@sstim/mcp on npm', href: 'https://www.npmjs.com/package/@sstim/mcp' },
        { label: 'Concept Reference API', href: ghBlob('docs/technical/CONCEPT_REFERENCE_API.md') },
      ],
    },
  ],
  more: [
    { label: 'Compare checked stimulus descriptions', href: '/manual/first-example/' },
    { label: 'Workbench overview', href: '/about/' },
    { label: 'Registries and citation', href: '/manual/registries/' },
  ],
}

export const registriesChapter = {
  id: 'registries',
  title: 'Registries and citation',
  short: 'Find SSTIM in BioPortal, BARTOC, FAIRsharing, Wikidata and other catalogs, or cite a frozen release.',
  audience: 'Reader · librarian · researcher · data publisher',
  level: 'No installation',
  intro: 'SSTIM has a persistent namespace, frozen releases and records in several public catalogs. Choose a catalog for browsing, a term IRI for shared meaning, or a release DOI and version IRI for reproducibility. Catalogs may serve different snapshots.',
  examples: [
    {
      title: 'Find the ontology in vocabulary catalogs',
      goal: 'Discover SSTIM alongside other biomedical and linked-data resources.',
      steps: [
        'Open NCBO BioPortal for its ontology record, indexed terms, submissions and downloads.',
        'Use BARTOC for a catalog entry on the knowledge organization system, FAIRsharing for its research-standard record, and Linked Open Vocabularies for the namespace and cataloged versions.',
      ],
      links: [
        { label: 'NCBO BioPortal', href: 'https://bioportal.bioontology.org/ontologies/SSTIM' },
        { label: 'BARTOC', href: 'https://bartoc.org/en/node/21154' },
        { label: 'FAIRsharing', href: 'https://fairsharing.org/8494' },
        { label: 'Linked Open Vocabularies', href: 'https://lov.linkeddata.es/dataset/vocabs/sstim' },
      ],
    },
    {
      title: 'Follow Wikidata and linked-data catalog records',
      goal: 'Find SSTIM as a knowledge resource and trace term mappings to their sources.',
      steps: [
        'Open the SSTIM ontology item in Wikidata. Some Wikidata items link to SSTIM term IRIs through exact-match statements (P2888).',
        'Read the mapping relation in SSTIM’s term record before reusing it. The DBpedia Knowledge Graph Catalog provides an entry and dataset links.',
      ],
      links: [
        { label: 'Wikidata Q141325360', href: 'https://www.wikidata.org/wiki/Q141325360' },
        { label: 'Wikidata mappings record', href: ghBlob('docs/ontology/WIKIDATA_CONTRIBUTION.md') },
        { label: 'DBpedia Knowledge Graph Catalog', href: 'https://kg-catalog.dbpedia.org/kg.html?id=sstim' },
      ],
    },
    {
      title: 'Cite a specific release or find archived source',
      goal: 'Let a reader identify the same ontology snapshot or source code you used.',
      steps: [
        'Open the Zenodo all-versions DOI and select the specific release you used. Record its version DOI, version IRI and profile in a validation or methods report.',
        'Use Software Heritage for archived source and GitHub for the citation file and current source.',
      ],
      links: [
        { label: 'Zenodo all-versions DOI', href: doiUrl(CONCEPT_DOI) },
        { label: 'Software Heritage source archive', href: 'https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/w3c-cg/sstim' },
        { label: 'Citation file', href: ghBlob('CITATION.cff') },
      ],
    },
    {
      title: 'Use the canonical namespace and reference',
      goal: 'Retrieve persistent term identifiers and immutable ontology artifacts.',
      steps: [
        'Use the w3id namespace to find stable identifiers and the released profile manifest. Read the generated OWL or SKOS reference for browsing, and check its displayed version when citing terms.',
        'Use a version-specific release in a pipeline. The manifest identifies the modules and their checksums.',
      ],
      links: [
        { label: 'Persistent SSTIM namespace', href: 'https://w3id.org/sstim' },
        { label: 'OWL reference', href: '/ontology/docs/' },
        { label: 'SKOS vocabulary', href: '/ontology/docs/vocab/' },
        { label: 'Published release manifest', href: 'https://w3id.org/sstim/manifest' },
      ],
    },
    {
      title: 'Find the public MCP entries',
      goal: 'Identify the correct official registry entry for your MCP client.',
      steps: [
        'Use io.github.w3c-cg/sstim-reference for hosted Streamable HTTP. Use io.github.w3c-cg/sstim for the npm package and a local stdio connection.',
        'See the AI client setup guide and distribution record for plugin availability and setup.',
      ],
      links: [
        { label: 'Hosted MCP Registry entry', href: 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.w3c-cg%2Fsstim-reference' },
        { label: 'Local MCP Registry entry', href: 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.w3c-cg%2Fsstim' },
        { label: 'AI client setup', href: '/manual/mcp/' },
        { label: 'MCP distribution record', href: ghBlob('docs/ecosystem/MCP_DISTRIBUTION.md') },
      ],
    },
  ],
  more: [
    { label: 'Registry records and checks', href: ghBlob('docs/ontology/REGISTRY_SUBMISSIONS.md') },
    { label: 'External references to SSTIM', href: ghBlob('docs/ontology/INBOUND_REFERENCES.md') },
  ],
}
