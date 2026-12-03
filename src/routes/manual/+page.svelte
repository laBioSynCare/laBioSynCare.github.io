<script>
  import { applicationRoute } from '../../config/applicationUrls.js'
  import { ONTOLOGY_DOCS_URL, VOCAB_DOCS_URL } from '../../ui/externalLinks.js'
  import { MANUAL_CHAPTERS } from '../../ui/manual/chapters.js'
</script>

<svelte:head>
  <title>SSTIM Manual | Sensory Stimulation Tools, Examples and Registries</title>
  <meta name="description" content="Explore sensory stimulation terms, compare published protocols, validate RDF with Python or JavaScript, connect ChatGPT or Claude, and find SSTIM in public registries." />
</svelte:head>

<main class="manual-index">
  <nav class="breadcrumbs" aria-label="Breadcrumb"><a href={applicationRoute('/')}>SSTIM</a><span>/</span><span aria-current="page">Manual</span></nav>
  <header class="hero">
    <h1>Use SSTIM</h1>
    <p class="lead">SSTIM is a living reference for sensory stimulation. Use the manual to explore how stimuli are described, compare published methods, document an experiment, or bring shared definitions into your software.</p>
    <div class="hero-actions">
      <a class="primary" href={applicationRoute('/manual/first-example/')}>Try an example in your browser</a>
      <a href={applicationRoute('/manual/tools/')}>Choose a tool</a>
      <a href={applicationRoute('/manual/registries/')}>Find or cite SSTIM</a>
    </div>
  </header>

  <section class="paths" aria-labelledby="workflows-heading">
    <h2 id="workflows-heading">Start with a task</h2>
    <div class="path-list">
      <article>
        <h3>Understand what was delivered</h3>
        <p>See how sound and light can share a signal, and how a description keeps their rates and levels clear.</p>
        <a href={applicationRoute('/manual/first-example/')}>Read the worked example</a>
        <a href={applicationRoute('/manual/workbench/')}>Explore Workbench</a>
      </article>
      <article>
        <h3>Compare and report experimental methods</h3>
        <p>Read reported parameters side by side or record actual playback events from PsychoPy, jsPsych or Lab Streaming Layer.</p>
        <a href={applicationRoute('/protocols/')}>Published protocols</a>
        <a href={applicationRoute('/manual/tools/')}>Research metadata tools</a>
      </article>
      <article>
        <h3>Publish or integrate linked data</h3>
        <p>Choose a profile, reuse stable identifiers, and validate data against a frozen release from your application or CI.</p>
        <a href={applicationRoute('/manual/ontology/')}>Ontology guide</a>
        <a href={applicationRoute('/manual/python/')}>Python</a>
        <a href={applicationRoute('/manual/javascript/')}>JavaScript</a>
      </article>
      <article>
        <h3>Give an AI assistant a reference</h3>
        <p>Connect an MCP client to search released terms, retrieve exact identifiers and review mappings for an existing data model.</p>
        <a href={applicationRoute('/manual/mcp/')}>ChatGPT, Claude and other MCP clients</a>
        <a href={applicationRoute('/agents/')}>Agent contribution guide</a>
      </article>
    </div>
  </section>

  <section class="catalog" aria-labelledby="chapter-heading">
    <h2 id="chapter-heading">Guides</h2>
    <div class="cards">
      {#each MANUAL_CHAPTERS as chapter (chapter.id)}
        <a class="chapter-card" href={applicationRoute('/manual/' + chapter.id + '/')}>
          <h3>{chapter.title} <span aria-hidden="true">↗</span></h3>
          <p>{chapter.short}</p>
          <span class="card-meta">{chapter.level}</span>
        </a>
      {/each}
    </div>
  </section>

  <section class="quick-links" aria-labelledby="resources-heading">
    <h2 id="resources-heading">Published packages and reference</h2>
    <div class="references">
      <a href={ONTOLOGY_DOCS_URL} rel="external">OWL ontology <span>Read reference ↗</span></a>
      <a href={VOCAB_DOCS_URL} rel="external">SKOS vocabulary <span>Read reference ↗</span></a>
      <a href="https://pypi.org/project/sstim/">Python <code>sstim</code> <span>PyPI ↗</span></a>
      <a href="https://www.npmjs.com/package/@sstim/core">JavaScript <code>@sstim/core</code> <span>npm ↗</span></a>
      <a href="https://www.npmjs.com/package/@sstim/mcp">Local MCP <code>@sstim/mcp</code> <span>npm ↗</span></a>
      <a href="https://github.com/w3c-cg/sstim">Source and issue tracker <span>GitHub ↗</span></a>
    </div>
  </section>
  <footer>Developed through the <a href="https://www.w3.org/community/sstim/">SSTIM W3C Community Group</a>. With thanks to <a href="https://biosyncare.com">BioSynCare</a>. Community Group work is not a W3C Recommendation.</footer>
</main>

<style>
  .manual-index { max-width: 1220px; margin: 0 auto; padding: 1.4rem clamp(1rem,4vw,3rem) 6rem; color: var(--app-text); }
  .breadcrumbs { display:flex; justify-content:flex-start; gap:.55rem; margin-bottom: 1.2rem; color: var(--app-muted); font-size:.8rem; }
  .breadcrumbs a, footer a {color:var(--app-accent)}
  .hero { border:1px solid var(--app-border); padding: clamp(1.5rem,5vw,3.5rem); background:var(--app-surface); }
  h1 { max-width: 19ch; font-size: clamp(2.2rem,5vw,4.2rem); line-height:1.08; letter-spacing:-.035em; margin:.2rem 0 1.1rem; color:var(--app-text-strong); }
  .lead { max-width:73ch; font-size:1.1rem; line-height:1.75; margin:0 0 1.35rem }
  .hero-actions { display:flex; gap:.65rem; flex-wrap:wrap; }
  .hero-actions a { display:inline-block; padding:.75rem 1rem; border:1px solid var(--app-accent); color:var(--app-accent); text-decoration:none; font-size:.88rem; font-weight:700; }
  .hero-actions .primary {background:var(--app-accent);color:var(--app-on-accent)}
  h2 { font-size:1.65rem;margin:.3rem 0 1.5rem;color:var(--app-text-strong); }
  .catalog,.paths,.quick-links { margin-top:3rem; }
  .cards { display:grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap:.85rem; }
  .chapter-card { padding:1.35rem; background:var(--app-surface); border:1px solid var(--app-border); color:var(--app-text); text-decoration:none; display:flex; flex-direction:column; min-height:205px; }
  .chapter-card:hover {border-color:var(--app-accent); box-shadow: 0 4px 12px #0000000c;}
  .chapter-card h3 {font-size:1.22rem;color:var(--app-text-strong);line-height:1.35;margin:.65rem 0;display:flex;justify-content:space-between;gap:.8rem;}
  .chapter-card h3 span{color:var(--app-accent)}
  .chapter-card p {font-size:.89rem;line-height:1.65;margin:0 0 auto}
  .card-meta {display:block;font-size:.74rem;color:var(--app-muted);border-top:1px solid var(--app-border-subtle);margin-top:1.2rem;padding-top:.7rem;}
  .path-list {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}
  .path-list article {margin:0;padding:1.3rem;background:var(--app-surface);border:1px solid var(--app-border)}
  .path-list h3 {font-size:1.05rem;margin:0 0 .5rem;color:var(--app-text-strong)}
  .path-list p{font-size:.87rem;line-height:1.7;margin:0 0 .8rem}
  .path-list a{color:var(--app-accent);font-size:.82rem;margin-right:.9rem}
  .references {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem}
  .references a{border-bottom:1px solid var(--app-border);padding:.8rem .2rem;display:flex;align-items:baseline;gap:.45rem;color:var(--app-text);text-decoration:none;font-size:.92rem;}
  .references a span{color:var(--app-accent);font-size:.8rem;margin-left:auto}
  footer{margin:3rem 0 0;padding-top:1.2rem;border-top:1px solid var(--app-border);color:var(--app-muted);font-size:.8rem;line-height:1.7}
  @media(max-width:900px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:630px){.cards,.path-list,.references{grid-template-columns:1fr}h1{max-width:none}.manual-index{padding-bottom:5rem}}
</style>
