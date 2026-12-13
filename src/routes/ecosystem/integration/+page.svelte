<script>
  import { applicationRoute } from '../../../config/applicationUrls.js'
  import { W3C_GROUP_URL, ghBlob } from '../../../ui/externalLinks.js'

  const sections = [
    {
      title: 'Knowledge and public discovery',
      intro: 'Explore how a technology, method or research artifact can be described and linked to shared knowledge.',
      links: [
        ['Graph Navigator', applicationRoute('/graph/'), 'Explore concepts, relationships and public records.'],
        ['Stakeholder directory', applicationRoute('/ecosystem/directory/'), 'Explore relevant organizations, applications and initiatives.'],
        ['SPARQL workbench', applicationRoute('/sparql/'), 'Query the public knowledge graph in the browser.'],
        ['Published protocols', applicationRoute('/protocols/'), 'Compare source-linked research procedures.'],
        ['Patch Studio', applicationRoute('/creator/'), 'Author and explore audiovisual reference configurations.'],
      ],
    },
    {
      title: 'Scientific visibility and linked data',
      intro: 'These external records describe, identify or archive SSTIM and its reference software. They make its shared vocabulary easier to find and cite; they do not automatically index individual products.',
      links: [
        ['BioPortal', 'https://bioportal.bioontology.org/ontologies/SSTIM', 'Biomedical ontology discovery and browsing.'],
        ['BARTOC', 'https://bartoc.org/en/node/21154', 'Knowledge organization systems registry.'],
        ['FAIRsharing', 'https://fairsharing.org/8494', 'Research standards and data-resource registry.'],
        ['Bioregistry', 'https://bioregistry.io/sstim', 'Prefix registry that resolves sstim, sstim.vocab, sstim.exposure and sstim.ecosystem identifiers.'],
        ['DBpedia Archivo', 'https://archivo.dbpedia.org/info?o=https://w3id.org/sstim', 'Ontology archive. Unreachable when checked on 2026-12-03; on 2026-09-20 it held a 0.16.0 development snapshot that only its own crawler can refresh.'],
        ['Linked Open Vocabularies (LOV)', 'https://lov.linkeddata.es/dataset/vocabs/sstim', 'Reusable linked-data vocabularies.'],
        ['DBpedia KG Catalog', 'https://kg-catalog.dbpedia.org/kg.html?id=sstim', 'Knowledge graph catalog.'],
        ['Wikidata', 'https://www.wikidata.org/wiki/Q141325360', 'Linked reference identifiers and term connections.'],
        ['Open Knowledge Graphs', 'https://openknowledgegraphs.com/resource/sstim/', 'Knowledge graph discovery catalog.'],
        ['Zenodo / DataCite', 'https://doi.org/10.5281/zenodo.21286974', 'Citable, versioned releases and related identifiers.'],
        ['OpenAlex', 'https://openalex.org/W7167924725', 'Scholarly graph record for the software.'],
        ['SciCrunch RRID', 'https://scicrunch.org/resolver/RRID:SCR_029394', 'Research Resource Identifier for SSTIM Workbench. Cite it in a methods section as SSTIM Workbench (RRID:SCR_029394).'],
        ['Software Heritage', 'https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/w3c-cg/sstim', 'Permanent archive of the source repository and its history.'],
      ],
    },
    {
      title: 'Developer and research interoperability',
      intro: 'Reuse your own data through published packages, formal validation and explicit mappings. Keep your implementation independent of any particular rendering engine.',
      links: [
        ['sstim · PyPI', 'https://pypi.org/project/sstim/', 'Python library and CLI: builders, search and profile validation.'],
        ['@sstim/core · npm', 'https://www.npmjs.com/package/@sstim/core', 'JavaScript client; Full-profile SHACL-SPARQL checks are partial.'],
        ['@sstim/mcp · npm', 'https://www.npmjs.com/package/@sstim/mcp', 'Installable MCP server with reference, validation and proposal tools.'],
        ['Concept Reference API', ghBlob('docs/technical/CONCEPT_REFERENCE_API.md'), 'Version-qualified concept records for applications.'],
        ['Adopting SSTIM', ghBlob('docs/ADOPTING_SSTIM.md'), 'Practical starter files, profiles and validation.'],
        ['Examples from research tools', ghBlob('examples/tools/README.md'), 'Runnable PsychoPy, jsPsych, Lab Streaming Layer and NWB examples that write or check SSTIM records. They are maintained here, and are neither plugins of those tools nor adoption by them.'],
        ['HED research interoperability', ghBlob('docs/ecosystem/HED_BIDS_INTEROP.md'), 'Tested bounded event crosswalk; complete BIDS and NWB bindings remain prospective.'],
      ],
    },
    {
      title: 'AI systems and agent tooling',
      intro: 'SSTIM provides reference knowledge and validation tools for AI workflows. Your own structured data can be supplied separately to compatible retrieval and integration workflows.',
      links: [
        ['OpenAI ChatGPT', 'https://chatgpt.com/plugins/plugin_asdk_app_6afcd533a15c8191a4992d9bed069be6', 'SSTIM Reference\'s public listing in ChatGPT\'s plugin directory. The AI distribution status below tracks its version and pending updates.'],
        ['Anthropic Claude / Claude Code', ghBlob('plugins/README.md#install-from-this-repository'), 'SSTIM Reference is published in the Claude directory for Claude Code, Cowork and the Claude apps. Both plugins also install from this repository\'s Claude Code marketplace.'],
        ['GitHub Copilot and VS Code', ghBlob('plugins/README.md'), 'Agent Plugin for VS Code and Copilot hosts, installed from source. Its Awesome Copilot catalog status is kept in the plugin index.'],
        ['Google Gemini CLI', ghBlob('packages/sstim-mcp/README.md#configure-your-software'), 'Documented MCP configuration, distinct from a dedicated Gemini app integration.'],
        ['Codex, Cursor, Neovim and other MCP clients', ghBlob('packages/sstim-mcp/README.md#configure-your-software'), 'Client-specific MCP setup instructions.'],
        ['Official MCP Registry', 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.w3c-cg/sstim', 'Published local and hosted server registrations.'],
        ['Glama', 'https://glama.ai/mcp/servers/w3c-cg/sstim', 'MCP server listing and connector discovery.'],
        ['Hosted MCP endpoint', ghBlob('services/sstim-mcp-remote/README.md'), 'Read-only remote reference service, no installation required.'],
        ['AI distribution status', ghBlob('docs/ecosystem/MCP_DISTRIBUTION.md'), 'Publication, directory review and distribution records.'],
      ],
    },
  ]
</script>

<svelte:head>
  <title>Integration &amp; ecosystem | SSTIM</title>
  <meta name="description" content="How sensory technologies and research can use SSTIM's open vocabulary, knowledge graph, developer tools, scientific registries and AI interfaces." />
</svelte:head>

<main class="integration-page">
  <header class="hero">
    <p class="eyebrow">SSTIM / Integration &amp; ecosystem</p>
    <h1>Connect sensory technology to shared knowledge.</h1>
    <p class="lede">A common scientific language helps independent software, devices, protocols and datasets become easier to understand, compare and reuse across research, engineering and AI.</p>
    <div class="flow" aria-label="Integration pathway">
      <div><small>01 · Describe</small><strong>Your technology</strong><span>Identity, interfaces, stimuli, conditions and sources</span></div>
      <div><small>02 · Align</small><strong>Shared semantics</strong><span>Versioned SSTIM terms, structured data and validation</span></div>
      <div><small>03 · Reuse</small><strong>Connected workflows</strong><span>Research, developer tools, knowledge graphs and AI</span></div>
    </div>
    <p>You retain your own identity, namespace and data. A shared representation complements your existing documentation and interfaces.</p>
    <nav aria-label="Integration page sections">
      <a href="#resources">Explore resources</a>
      <a href="#examples">See examples</a>
      <a href="#reach">Follow adoption</a>
      <a href="#start">Get started</a>
    </nav>
  </header>

  <section id="resources">
    <p class="eyebrow">Available infrastructure</p>
    <h2>One vocabulary, many paths to reuse</h2>
    <p>Each resource below has a distinct role. The published vocabulary and reference tools are available now; product-level capability publication and discovery in shared SSTIM services are still being developed.</p>
    {#each sections as section (section.title)}
      <div class="resource-group">
        <h3>{section.title}</h3>
        <p>{section.intro}</p>
        <div class="resource-grid">
          {#each section.links as [name, href, description] (name)}
            <article>
              <h4><a {href}>{name}</a></h4>
              <p>{description}</p>
            </article>
          {/each}
        </div>
      </div>
    {/each}
    <p class="source-note">For registry status and dates, consult the <a href={ghBlob('docs/ontology/REGISTRY_SUBMISSIONS.md')}>registry records</a> and <a href={ghBlob('docs/ontology/INBOUND_REFERENCES.md')}>inbound references</a>. Package publication and AI-host availability are maintained in the linked source records.</p>
  </section>

  <section id="examples">
    <p class="eyebrow">Inspect real artifacts</p>
    <h2>From description to implementation</h2>
    <div class="resource-grid">
      <!-- The graph resolves these fragments after loading RDF; they are
           not HTML element IDs for the prerender crawler to validate. -->
      <article><h3><a href={applicationRoute('/graph/') + '#bsclab:'} rel="external">Workbench identity</a></h3><p>Inspect a public implementation record and its relationships in the graph.</p></article>
      <article><h3><a href={applicationRoute('/graph/') + '#bsclab:component/patch-studio'} rel="external">Patch Studio component</a></h3><p>Explore the identity of a software component, distinct from its authoring vocabulary.</p></article>
      <article><h3><a href={ghBlob('docs/technical/SESSION_PACKAGE.md')}>Portable session package</a></h3><p>Examine the lossless native patch, partial RDF projection and integrity manifest format.</p></article>
    </div>
    <p>These are artifacts of SSTIM Workbench, the project's own reference environment. Examples from independently owned technologies will join them as their records are published under the <a href={ghBlob('docs/ecosystem/IMPLEMENTATION_PUBLICATION.md')}>implementation publication procedure</a>, which separates public identity from capability evidence, applies the same criteria to every owner, and records the review relationship.</p>
  </section>

  <section id="reach">
    <p class="eyebrow">An evolving reference</p>
    <h2>Expanding distribution and measurable interest</h2>
    <p>Release readership has increased across the recent series, and external research corpora, software indexes and MCP catalogs have discovered SSTIM. The <a href={ghBlob('docs/ecosystem/USAGE_SIGNALS.md')}>dated usage readings</a> record what was measured, distinguish automated activity from human use, and track independent adoption separately.</p>
    <p>As more independent descriptions and compatible workflows emerge, a well-structured profile can be reused without rebuilding its meaning for each new channel. External indexing and use depend on the receiving system.</p>
    <p>Browse the <a href={applicationRoute('/ecosystem/directory/')}>stakeholder directory</a> for organizations and initiatives in the field. A directory entry is not a partnership or an adoption claim.</p>
  </section>

  <section id="start">
    <p class="eyebrow">Open participation</p>
    <h2>Start with a real integration question</h2>
    <p>Choose an artifact and an intended exchange or discovery use case. Reuse an existing term where possible, keep your data under your control, validate a named release and share source-backed corrections through the normal review process.</p>
    <nav aria-label="Adoption and contribution">
      <a href={ghBlob('docs/ADOPTING_SSTIM.md')}>Adoption guide</a>
      <a href={applicationRoute('/contribute/')}>Contribute</a>
      <a href={applicationRoute('/ecosystem/')}>Ecosystem architecture</a>
      <a href={W3C_GROUP_URL}>W3C Community Group</a>
    </nav>
  </section>
</main>

<style>
  .integration-page { max-width: 1080px; margin: 0 auto; padding: 2rem 1.15rem 6rem; color: var(--app-text); }
  .hero { border-bottom: 1px solid var(--app-border); padding-bottom: 2rem; }
  .eyebrow { font-size: .73rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--app-muted); margin: 0 0 .6rem; }
  h1 { font-size: clamp(2rem, 5vw, 3.4rem); line-height: 1.08; letter-spacing: -.035em; max-width: 18ch; margin: 0 0 1rem; color: var(--app-text-strong); }
  .lede { max-width: 75ch; font-size: 1.15rem; line-height: 1.6; }
  .flow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .8rem; margin: 1.5rem 0; }
  .flow > div { border: 1px solid var(--app-border); border-top: 3px solid var(--app-accent); padding: 1rem; border-radius: .65rem; display: grid; gap: .5rem; }
  .flow small { color: var(--app-muted); font-weight: 600; }
  .flow strong { font-size: 1.15rem; color: var(--app-text-strong); }
  .flow span { font-size: .9rem; line-height: 1.5; }
  nav { display: flex; flex-wrap: wrap; gap: .55rem 1.2rem; padding: .5rem 0; }
  nav a { font-weight: 600; }
  section { padding: 2rem 0; border-bottom: 1px solid var(--app-border); scroll-margin-top: 5rem; }
  h2 { font-size: clamp(1.5rem, 3vw, 2rem); color: var(--app-text-strong); margin: 0 0 .65rem; }
  section > p { line-height: 1.65; max-width: 85ch; }
  .resource-group { margin: 1.6rem 0; }
  .resource-group > h3 { font-size: 1.2rem; color: var(--app-text-strong); margin: 0 0 .5rem; }
  .resource-group > p { max-width: 85ch; font-size: .92rem; color: var(--app-muted); }
  .resource-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .65rem; }
  .resource-grid article { margin: 0; padding: .85rem 1rem; border: 1px solid var(--app-border); border-radius: .55rem; box-shadow: none; }
  .resource-grid h3, .resource-grid h4 { font-size: 1rem; margin: 0 0 .3rem; }
  .resource-grid p { margin: 0; font-size: .88rem; line-height: 1.55; color: var(--app-muted); }
  .resource-grid + p { margin-top: 1rem; }
  .source-note { font-size: .86rem; color: var(--app-muted); }
  @media (max-width: 650px) {
    .flow, .resource-grid { grid-template-columns: 1fr; }
  }
</style>
