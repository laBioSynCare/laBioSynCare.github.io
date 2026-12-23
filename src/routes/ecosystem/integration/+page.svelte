<script>
  // Linked from outside documents as "Explore integration possibilities".
  // Every listing named here is recorded, with the date it was checked, in
  // docs/ecosystem/SSTIM_PRESENCE.md; when a row there changes, change it here.
  // Each AI entry says what kind of thing it is, because a published listing,
  // a client that can be configured and a documentation index are different
  // promises, and none of them yet searches product records (ADR 0075).
  import { applicationAsset, applicationRoute } from '../../../config/applicationUrls.js'
  import {
    CHATGPT_PLUGIN_URL,
    CONTEXT7_URL,
    MCP_REGISTRY_URL,
    SSTIM_MCP_ENDPOINT,
    W3C_GROUP_URL,
    ghBlob,
  } from '../../../ui/externalLinks.js'
  import { PROFILE_REQUEST_URL, PROPOSAL_URL } from '../../../ui/ecosystem/directoryState.js'
  import PageMeta from '../../../ui/seo/PageMeta.svelte'

  const benefits = [
    ['Be found and understood', 'A public profile, a persistent identifier and search-friendly pages describe the technology in terms the field shares.'],
    ['Be readable by AI systems', 'The same description is published as structured data that assistants and agents can fetch and quote with its sources.'],
    ['Say exactly what is meant', 'Techniques, senses and parameters map to defined, versioned terms instead of marketing words that differ from one company to the next.'],
    ['Integrate with less custom work', 'Third-party software reads one format through published libraries, a static API and standard RDF.'],
    ['Be compared fairly', 'Shared terms let products be compared on what each documents, with every statement attributed to its source.'],
    ['Connect to existing infrastructure', 'SSTIM is cataloged in scientific registries, archives and knowledge graphs that researchers already use.'],
    ['Work with researchers', 'Protocols, sessions and evidence use the same vocabulary, so a study and a product can be described side by side.'],
  ]

  const audiences = [
    {
      title: 'Executives and product owners',
      text: 'See a worked product example, then the five steps and what stays under your control.',
      links: [['See a product example', applicationRoute('/ecosystem/showcase/')], ['The five steps', '#process']],
    },
    {
      title: 'Developers and technical teams',
      text: 'Packages, the static API, data formats and runnable examples.',
      links: [['Developer resources', '#technology'], ['Code against a real record', applicationRoute('/ecosystem/showcase/') + '#views']],
    },
    {
      title: 'Researchers',
      text: 'Published protocols, research-tool examples, and where SSTIM is cataloged and archived.',
      links: [['Scientific reach', '#registries'], ['Published protocols', applicationRoute('/protocols/')]],
    },
    {
      title: 'Organizations that want to take part',
      text: 'Find or correct your directory entry, ask for a product profile, or join the Community Group.',
      links: [['Ask for a product profile', PROFILE_REQUEST_URL], ['Find your entry', applicationRoute('/ecosystem/directory/')]],
    },
  ]

  // What kind of thing each AI entry is. Shown on every card.
  const KIND = {
    service: 'Hosted service',
    listing: 'Published listing',
    client: 'Compatible client',
    docs: 'Documentation index',
  }

  const aiEntries = [
    ['SSTIM Reference', SSTIM_MCP_ENDPOINT, 'service', 'A public, read-only MCP endpoint: search and explain SSTIM concepts and releases, search the directory of the field and its product records, and prepare feedback. No account, key or installation.', ghBlob('services/sstim-mcp-remote/README.md')],
    ['ChatGPT', CHATGPT_PLUGIN_URL, 'listing', 'SSTIM Reference in ChatGPT’s plugin directory, recorded as public on 12 December 2026.', ghBlob('docs/ecosystem/OPENAI_PLUGIN_SUBMISSION.md')],
    ['Claude', ghBlob('plugins/README.md#install-from-this-repository'), 'listing', 'SSTIM Reference, published in the Claude directory for the Claude apps, Cowork and Claude Code on 12 December 2026. Its public directory page is not live yet; it installs from this repository today.', ghBlob('docs/ecosystem/ANTHROPIC_PLUGIN_SUBMISSION.md')],
    ['Official MCP Registry', MCP_REGISTRY_URL, 'listing', 'Both servers, the hosted endpoint and the installable @sstim/mcp, registered under io.github.w3c-cg.', ghBlob('docs/ecosystem/MCP_DISTRIBUTION.md')],
    ['GitHub Copilot and VS Code', 'https://awesome-copilot.github.com/plugin/sstim-sensory-reference/', 'listing', 'An agent plugin for VS Code and Copilot, listed in Awesome Copilot since 10 December 2026.', ghBlob('plugins/README.md')],
    ['Context7', CONTEXT7_URL, 'docs', 'The repository’s documentation and public API, indexed for coding agents since 13 December 2026.', ghBlob('context7.json')],
    ['Claude Code', ghBlob('plugins/README.md#install-from-this-repository'), 'client', 'Install either Claude plugin from this repository’s marketplace, or configure @sstim/mcp.', null],
    ['OpenAI Codex', ghBlob('packages/sstim-mcp/README.md#configure-your-software'), 'client', 'Documented configuration for the Codex CLI and IDE extension.', null],
    ['Gemini CLI', ghBlob('packages/sstim-mcp/README.md#configure-your-software'), 'client', 'Documented configuration for Gemini CLI. This is not a Gemini app integration.', null],
    ['Cursor', ghBlob('packages/sstim-mcp/README.md#configure-your-software'), 'client', 'Documented project or global MCP configuration.', null],
  ]

  // Each item: name, href, description, and whether the link must bypass the
  // client router and prerender crawler (generated files and graph fragments).
  const discovery = [
    ['SSTIM Workbench', applicationRoute('/'), 'The public reference environment: browse, query, validate and author, with no account.', false],
    ['Sensory stimulation directory', applicationRoute('/ecosystem/directory/'), 'Products, companies, laboratories, standards and people of the field, from public sources, with shareable filtered links.', false],
    ['Product profiles', applicationRoute('/implementation/'), 'One page per recorded product: its identity record beside its own documentation, mapped to SSTIM terms and labelled by source.', false],
    ['Graph Navigator', applicationRoute('/graph/'), 'Every record and term with its relationships, in the browser.', false],
    ['Persistent identifiers', 'https://w3id.org/sstim/implementation/biosyncare', 'w3id.org addresses that stay stable when hosting moves. One address serves a web page to people and Turtle or JSON-LD to software.', true],
    ['Search-engine friendly pages', applicationAsset('/sitemap.xml'), 'Every page is prerendered HTML with a title, description and sitemap entry, readable without JavaScript.', true],
    ['Machine-readable metadata', applicationAsset('/llms.txt'), 'schema.org JSON-LD on product profiles, and llms.txt and llms-full.txt summaries for AI systems that read the web.', true],
    ['Wikidata and Open Knowledge Graphs', 'https://www.wikidata.org/wiki/Q141325360', 'SSTIM has a Wikidata item, and 58 other items link to its terms; Open Knowledge Graphs lists it from there.', false],
  ]

  const developer = [
    ['Concept Reference API', applicationAsset('/api/v1/index.json'), 'Static JSON for the classes, properties and concepts of each supported release. No key, cacheable, callable from a browser.', true],
    ['sstim (Python, PyPI)', 'https://pypi.org/project/sstim/', 'Search, explain, build and validate records; a command line tool too.', false],
    ['@sstim/core (JavaScript, npm)', 'https://www.npmjs.com/package/@sstim/core', 'The same client for browsers and Node.js. Full-profile SHACL-SPARQL checks are partial.', false],
    ['@sstim/mcp (JavaScript, npm)', 'https://www.npmjs.com/package/@sstim/mcp', 'An installable MCP server with reference, validation and proposal tools.', false],
    ['SPARQL workbench', applicationRoute('/sparql/?example=catalog-implementations'), 'Query the public graph in the browser, starting from the product records.', false],
    ['Data formats', ghBlob('docs/ADOPTING_SSTIM.md'), 'Turtle and JSON-LD records, SHACL profiles, the preset and session JSON schemas, and the portable session package.', false],
    ['Examples from research tools', ghBlob('examples/tools/README.md'), 'Runnable PsychoPy, jsPsych, Lab Streaming Layer and NWB examples. They are maintained here and are neither plugins of those tools nor adoption by them.', false],
    ['HED and BIDS', ghBlob('docs/ecosystem/HED_BIDS_INTEROP.md'), 'A tested, bounded event crosswalk; complete BIDS and NWB bindings remain prospective.', false],
    ['Portable session package', ghBlob('docs/technical/SESSION_PACKAGE.md'), 'A lossless native patch, a partial RDF projection and an integrity manifest in one file.', false],
    ['Patch Studio', applicationRoute('/creator/'), 'Author and play audiovisual reference configurations in the browser.', false],
  ]

  const registries = [
    ['BioPortal', 'https://bioportal.bioontology.org/ontologies/SSTIM', 'Biomedical ontology repository.'],
    ['BARTOC', 'https://bartoc.org/en/node/21154', 'Registry of knowledge organization systems.'],
    ['FAIRsharing', 'https://fairsharing.org/8494', 'Registry of research standards and data resources.'],
    ['bio.tools', 'https://bio.tools/sstim', 'Life-science software registry: SSTIM as ontology, web application, library, command line tool and web API.'],
    ['Bioregistry', 'https://bioregistry.io/sstim', 'Resolves the sstim, sstim.vocab, sstim.exposure and sstim.ecosystem prefixes.'],
    ['Linked Open Vocabularies', 'https://lov.linkeddata.es/dataset/vocabs/sstim', 'Catalog of reusable linked-data vocabularies.'],
    ['DBpedia Archivo', ghBlob('docs/ontology/REGISTRY_SUBMISSIONS.md#dbpedia-archivo--indexed-2026-08-17'), 'Ontology archive. On 23 December 2026 its address presented another site’s certificate, so this links to our record of the listing instead. On 20 September it held a 0.16.0 development snapshot that only its own crawler can refresh.'],
    ['DBpedia KG Catalog', 'https://kg-catalog.dbpedia.org/kg.html?id=sstim', 'Knowledge graph catalog.'],
    ['Wikidata', 'https://www.wikidata.org/wiki/Q141325360', 'SSTIM’s item, with every release since 0.2.0.'],
    ['Open Knowledge Graphs', 'https://openknowledgegraphs.com/resource/sstim/', 'Knowledge graph discovery catalog.'],
    ['Zenodo and DataCite', 'https://doi.org/10.5281/zenodo.21286974', 'A citable DOI for every release.'],
    ['OpenAlex', 'https://openalex.org/W7167924725', 'Scholarly graph record for the software.'],
    ['SciCrunch RRID', 'https://scicrunch.org/resolver/RRID:SCR_029394', 'Research Resource Identifier: cite SSTIM Workbench (RRID:SCR_029394) in a methods section.'],
    ['Software Heritage', 'https://archive.softwareheritage.org/browse/origin/?origin_url=https://github.com/w3c-cg/sstim', 'Permanent archive of the source and its history.'],
  ]

  const steps = [
    ['Describe your technology', 'Send links to your public pages: website, documentation, store listings. A short prefilled form is enough; no RDF needed.', 'Works today'],
    ['Map its capabilities to SSTIM', 'Each technique, sense and capability you document is matched to an SSTIM term and marked as the same, related, framework-specific or unmapped. You see and correct the mapping.', 'Works today'],
    ['Validate the representation', 'The identity record is checked against SSTIM’s published SHACL shapes; the site does not build if it fails.', 'Works today'],
    ['Publish and connect', 'After your review, the record gets a persistent identifier and a profile page, and is listed in the directory and graph. Publication follows a written procedure that treats every owner alike.', 'Works today, in batches'],
    ['Enable discovery and reuse', 'People, developers and AI systems that fetch URLs reach the same record, and SSTIM Reference finds it by directory search. Search by the techniques a product delivers awaits ADR 0072.', 'In part'],
  ]
</script>

<PageMeta
  title="Integration possibilities | SSTIM Workbench"
  description="How SSTIM helps make a sensory technology easier to find, understand, compare and integrate: AI access, public discoverability, developer tools and scientific registries, and the five steps to take part."
/>

<main class="integration-page">
  <header class="hero">
    <p class="eyebrow">SSTIM / Integration</p>
    <h1>Make a sensory technology easier to find, understand and integrate</h1>
    <p class="lede">SSTIM is an open vocabulary for sensory stimulation, developed in a W3C Community Group. Describing a product in its terms gives one public, structured description that people, software and AI systems can all read, with every statement linked to its source.</p>

    <ul class="benefits" aria-label="What a structured description offers">
      {#each benefits as [title, text] (title)}
        <li><strong>{title}</strong><span>{text}</span></li>
      {/each}
    </ul>

    <div class="hero-actions">
      <a class="primary" href={applicationRoute('/ecosystem/showcase/')}>See a product example</a>
      <a href="#process">How it works, in five steps</a>
      <a href={PROFILE_REQUEST_URL} rel="external">Describe your technology</a>
    </div>
    <p class="hero-note">Taking part is free and vendor-neutral. A listing or profile is not an endorsement, certification or partnership, and is not a W3C Recommendation. Discovery by search engines and AI systems depends on those systems; nobody can promise ranking or recommendations.</p>
  </header>

  <nav class="audiences" aria-labelledby="audiences-title">
    <h2 id="audiences-title" class="eyebrow">Where to start</h2>
    {#each audiences as audience (audience.title)}
      <section>
        <h3>{audience.title}</h3>
        <p>{audience.text}</p>
        <p class="audience-links">
          {#each audience.links as [label, href] (label)}
            <a {href} rel={href.startsWith('http') ? 'external' : undefined}>{label}</a>
          {/each}
        </p>
      </section>
    {/each}
  </nav>

  <!-- #resources and #start are the section anchors of this page before
       2026-12-16, kept so links made then still land. -->
  <div id="resources">
  <section id="ai" aria-labelledby="ai-title">
    <p class="eyebrow">1 · AI visibility &amp; interoperability</p>
    <h2 id="ai-title">Reach AI assistants and agents through open interfaces</h2>
    <p>SSTIM’s reference knowledge is available to AI systems through the Model Context Protocol (MCP), plugin directories and documentation indexes. An assistant connected to SSTIM Reference can look up what a technique is, how terms relate and which release defines them, and quote the source.</p>
    <p class="boundary"><strong>What it does not do yet:</strong> SSTIM Reference finds organizations and products in SSTIM’s directory, with a product’s record and profile page where one exists, but it cannot say which techniques a product delivers: SSTIM makes no such statements until ADR 0072 is decided. A product’s own record is also reachable at its persistent identifier, which any assistant that fetches web pages can read. The <a href={applicationRoute('/ecosystem/showcase/') + '#ask'}>product example</a> shows which questions are answered today and which are planned.</p>
    <ul class="cards">
      {#each aiEntries as [name, href, kind, text, record] (name)}
        <li>
          <span class={'kind kind-' + kind}>{KIND[kind]}</span>
          <h3><a {href} rel="external">{name}</a></h3>
          <p>{text}</p>
          {#if record}<p class="record"><a href={record} rel="external">Record</a></p>{/if}
        </li>
      {/each}
    </ul>
    <dl class="legend">
      <div><dt>{KIND.service}</dt><dd>Runs and answers now.</dd></div>
      <div><dt>{KIND.listing}</dt><dd>Accepted into a public directory.</dd></div>
      <div><dt>{KIND.client}</dt><dd>Works with documented setup; no listing implied.</dd></div>
      <div><dt>{KIND.docs}</dt><dd>Makes the documentation searchable for coding agents.</dd></div>
    </dl>
  </section>

  <section id="discovery" aria-labelledby="discovery-title">
    <p class="eyebrow">2 · Consumer reach &amp; public discoverability</p>
    <h2 id="discovery-title">A public, citable presence that people and search engines can read</h2>
    <p>Consumers, clinicians, researchers and partners usually start from a search. SSTIM publishes each description as plain web pages backed by structured data and a stable address, so the same facts appear wherever someone looks.</p>
    <ul class="cards">
      {#each discovery as [name, href, text, external] (name)}
        <li>
          <h3><a {href} rel={external ? 'external' : undefined}>{name}</a></h3>
          <p>{text}</p>
        </li>
      {/each}
    </ul>
  </section>

  <section id="technology" aria-labelledby="technology-title">
    <p class="eyebrow">3 · Technology integration &amp; scientific reach</p>
    <h2 id="technology-title">Reuse descriptions in software and research</h2>
    <p>Developers and research teams read SSTIM through published packages and open formats, and can check their own data against the same rules SSTIM applies to itself. Your implementation stays independent of any rendering engine or vendor.</p>
    <h3 class="group-title">Developer resources</h3>
    <ul class="cards">
      {#each developer as [name, href, text, external] (name)}
        <li>
          <h4><a {href} rel={external || href.startsWith('http') ? 'external' : undefined}>{name}</a></h4>
          <p>{text}</p>
        </li>
      {/each}
    </ul>

    <h3 class="group-title" id="registries">Where SSTIM itself is cataloged and archived</h3>
    <p class="group-intro">These registries and archives describe, identify or preserve SSTIM, its vocabulary and its reference software. They make the shared terms easier to find and cite. <strong>They do not index individual products</strong>: a product reaches them only through SSTIM’s own pages and identifiers.</p>
    <ul class="registry-list">
      {#each registries as [name, href, text] (name)}
        <li><a {href} rel="external">{name}</a> <span>{text}</span></li>
      {/each}
    </ul>
    <p class="source-note">Status and check dates: <a href={ghBlob('docs/ecosystem/SSTIM_PRESENCE.md')} rel="external">where SSTIM appears</a>, <a href={ghBlob('docs/ontology/REGISTRY_SUBMISSIONS.md')} rel="external">registry records</a> and <a href={ghBlob('docs/ecosystem/USAGE_SIGNALS.md')} rel="external">dated usage readings</a>, which separate automated activity from human use.</p>
  </section>

  </div>

  <section id="process" aria-labelledby="process-title">
    <span id="start"></span>
    <p class="eyebrow">How it works</p>
    <h2 id="process-title">Five steps from your documentation to a reusable record</h2>
    <ol class="steps">
      {#each steps as [title, text, state], index (title)}
        <li>
          <span class="step-number" aria-hidden="true">{index + 1}</span>
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
            <p class={state === 'In part' ? 'step-state partial' : 'step-state'}>{state}</p>
          </div>
        </li>
      {/each}
    </ol>

    <dl class="terms">
      <div><dt>You provide</dt><dd>Links to your public pages, and a review of the text before it is published.</dd></div>
      <div><dt>What is produced</dt><dd>An identity record (name, organization, website, platforms, sources) in Turtle and JSON-LD, and a profile page that quotes your documentation and maps it to SSTIM terms.</dd></div>
      <div><dt>What stays yours</dt><dd>Your name, brand, namespace, data and documentation. SSTIM links to your pages; it does not copy private data or require an API.</dd></div>
      <div><dt>What becomes public</dt><dd>Only what your public pages already say, each statement labelled as your own words or as SSTIM’s record. SSTIM’s records are published under CC BY 4.0.</dd></div>
      <div><dt>What developers and AI can access</dt><dd>The record at its persistent identifier, the graph, SPARQL, schema.org metadata, and directory search in SSTIM Reference.</dd></div>
      <div><dt>How updates work</dt><dd>Ask for a correction or removal at any time. The forms open a prefilled public issue on GitHub (a free account is needed); the change is reviewed there and published with the next site update.</dd></div>
    </dl>

    <p>SSTIM cannot yet state which techniques a product delivers; that awaits a decision on <a href={ghBlob('docs/decisions/0072-scoped-positive-delivery-status.md')} rel="external">scoped delivery status</a>. Until then a profile quotes the product’s own documentation, and says so. Publication follows the <a href={ghBlob('docs/ecosystem/IMPLEMENTATION_PUBLICATION.md')} rel="external">implementation publication procedure</a>, which applies the same rules to every owner, including the projects of SSTIM’s own maintainer.</p>

    <div class="actions">
      <a class="primary" href={applicationRoute('/ecosystem/showcase/')}>See a product example</a>
      <a href={PROFILE_REQUEST_URL} rel="external">Ask for a product profile</a>
      <a href={PROPOSAL_URL} rel="external">Propose a directory entry</a>
      <a href={applicationRoute('/contribute/')}>Contribute to the vocabulary</a>
      <a href={W3C_GROUP_URL} rel="external">Join the W3C Community Group</a>
    </div>
  </section>
</main>

<style>
  .integration-page { max-width: 1120px; margin: 0 auto; padding: 1.6rem 1.1rem 6rem; color: var(--app-text); }
  .hero { padding-bottom: 1.4rem; border-bottom: var(--app-border-width) solid var(--app-border); }
  .eyebrow { margin: 0 0 0.45rem; color: var(--app-accent); font-size: 0.7rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; }
  h1 { max-width: 24ch; margin: 0; color: var(--app-text-strong); font-size: clamp(1.75rem, 3.8vw, 2.7rem); letter-spacing: -0.02em; line-height: 1.1; }
  .lede { max-width: 72ch; margin: 0.8rem 0 0; font-size: 1.02rem; line-height: 1.6; }

  .benefits {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
    gap: 0.45rem;
    margin: 1.1rem 0 0;
    padding: 0;
    list-style: none;
  }
  .benefits li {
    display: grid;
    gap: 0.15rem;
    margin: 0;
    padding: 0.6rem 0.75rem;
    border: var(--app-border-width) solid var(--app-border);
    border-left: 3px solid var(--app-accent);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    list-style: none;
  }
  .benefits strong { color: var(--app-text-strong); font-size: 0.88rem; }
  .benefits span { color: var(--app-muted); font-size: 0.8rem; line-height: 1.45; }

  .hero-actions, .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.1rem; }
  .hero-actions a, .actions a {
    padding: 0.5rem 0.85rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    color: var(--app-text-strong);
    font-size: 0.84rem;
    font-weight: 650;
    text-decoration: none;
  }
  .hero-actions a.primary, .actions a.primary { border-color: var(--app-accent); background: var(--app-accent); color: var(--app-on-accent); }
  .hero-actions a:hover, .actions a:hover { border-color: var(--app-accent); }
  .hero-note { max-width: 85ch; margin: 0.9rem 0 0; color: var(--app-muted); font-size: 0.8rem; line-height: 1.5; }

  .audiences {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
    gap: 0.6rem;
    padding: 1.2rem 0;
    border-bottom: var(--app-border-width) solid var(--app-border);
  }
  .audiences section { padding: 0.75rem 0.85rem; border: var(--app-border-width) solid var(--app-border); border-radius: var(--app-radius); background: var(--app-surface); }
  .audiences > .eyebrow { grid-column: 1 / -1; margin: 0; font-size: 0.7rem; }
  .audiences h3 { margin: 0 0 0.3rem; color: var(--app-text-strong); font-size: 0.95rem; }
  .audiences p { margin: 0; color: var(--app-muted); font-size: 0.82rem; line-height: 1.45; }
  .audiences .audience-links { display: flex; flex-wrap: wrap; gap: 0.3rem 0.9rem; margin-top: 0.5rem; }
  .audience-links a { font-size: 0.82rem; font-weight: 650; }

  #resources, #start { display: block; scroll-margin-top: calc(var(--app-header-height, 3.5rem) + 1rem); }
  section[id] { padding: 1.8rem 0; border-bottom: var(--app-border-width) solid var(--app-border); scroll-margin-top: calc(var(--app-header-height, 3.5rem) + 1rem); }
  h2 { margin: 0 0 0.6rem; color: var(--app-text-strong); font-size: clamp(1.35rem, 2.6vw, 1.8rem); line-height: 1.2; }
  section[id] > p { max-width: 82ch; line-height: 1.6; }
  .boundary { padding: 0.65rem 0.85rem; border-left: 3px solid var(--app-warn); border-radius: var(--app-radius); background: var(--app-surface-2); font-size: 0.9rem; }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 0.6rem;
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
  }
  .cards li {
    display: grid;
    align-content: start;
    gap: 0.3rem;
    margin: 0;
    padding: 0.8rem 0.95rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    list-style: none;
  }
  .cards h3, .cards h4 { margin: 0; font-size: 1rem; }
  .cards p { margin: 0; color: var(--app-muted); font-size: 0.86rem; line-height: 1.5; }
  .cards .record { font-size: 0.78rem; }
  .kind { justify-self: start; padding: 0.1rem 0.45rem; border-radius: 999px; font-size: 0.66rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }
  .kind-service { background: color-mix(in srgb, var(--app-ok) 18%, transparent); color: var(--app-text-strong); }
  .kind-listing { background: color-mix(in srgb, var(--app-accent) 16%, transparent); color: var(--app-text-strong); }
  .kind-client, .kind-docs { border: var(--app-border-width) solid var(--app-border); color: var(--app-muted); }

  .legend { display: flex; flex-wrap: wrap; gap: 0.4rem 1.4rem; margin: 0.9rem 0 0; font-size: 0.78rem; }
  .legend div { display: flex; gap: 0.35rem; }
  .legend dt { color: var(--app-text-strong); font-weight: 700; }
  .legend dd { margin: 0; color: var(--app-muted); }

  .group-title { margin: 1.6rem 0 0.2rem; color: var(--app-text-strong); font-size: 1.1rem; scroll-margin-top: calc(var(--app-header-height, 3.5rem) + 1rem); }
  .group-intro { max-width: 82ch; color: var(--app-text); font-size: 0.9rem; line-height: 1.55; }
  .registry-list { columns: 2 320px; column-gap: 1.6rem; margin: 0.8rem 0 0; padding: 0; list-style: none; }
  .registry-list li { break-inside: avoid; margin: 0 0 0.55rem; font-size: 0.86rem; line-height: 1.45; list-style: none; }
  .registry-list a { font-weight: 700; }
  .registry-list span { color: var(--app-muted); }
  .source-note { color: var(--app-muted); font-size: 0.82rem; }

  .steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 0.6rem; margin: 1rem 0; padding: 0; list-style: none; counter-reset: none; }
  .steps li { display: flex; gap: 0.6rem; margin: 0; padding: 0.75rem; border: var(--app-border-width) solid var(--app-border); border-top: 3px solid var(--app-accent); border-radius: var(--app-radius); background: var(--app-surface); list-style: none; }
  .step-number { flex: none; display: grid; place-items: center; width: 1.6rem; height: 1.6rem; border-radius: 50%; background: var(--app-accent); color: var(--app-on-accent); font-size: 0.8rem; font-weight: 800; }
  .steps h3 { margin: 0 0 0.25rem; color: var(--app-text-strong); font-size: 0.92rem; }
  .steps p { margin: 0; color: var(--app-muted); font-size: 0.8rem; line-height: 1.45; }
  .steps .step-state.partial { color: var(--app-warn); }
  .steps .step-state { margin-top: 0.4rem; color: var(--app-ok); font-size: 0.66rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }

  .terms { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 0.5rem 1.4rem; margin: 1.2rem 0; }
  .terms div { padding: 0.55rem 0 0.55rem 0.8rem; border-left: 2px solid var(--app-border); }
  .terms dt { color: var(--app-text-strong); font-size: 0.86rem; font-weight: 700; }
  .terms dd { margin: 0.15rem 0 0; font-size: 0.86rem; line-height: 1.5; }

  @media (max-width: 640px) {
    .hero-actions a, .actions a { width: 100%; text-align: center; }
  }
</style>
