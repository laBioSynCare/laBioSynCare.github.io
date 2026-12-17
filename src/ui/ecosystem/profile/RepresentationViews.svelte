<script>
  // One product, five forms: for people, for AI assistants, as structured
  // data, in the knowledge graph, and in code. Every panel reads the same
  // profile object, so they cannot disagree.
  //
  // Prerendered with every panel visible, each under its own heading, so the
  // page reads in full without JavaScript and to crawlers. After hydration the
  // panels become tabs (WAI-ARIA tabs pattern, arrow keys move between them).
  import { onMount } from 'svelte'
  import { applicationRoute } from '../../../config/applicationUrls.js'
  import { developerExamples, profileDigest, profileJsonLd } from '../profileModel.js'
  import CopyButton from './CopyButton.svelte'
  import ProductProfile from './ProductProfile.svelte'
  import RelationshipMap from './RelationshipMap.svelte'

  const { profile, pathname, outputs = {}, outputsDate = null } = $props()
  const shown = $derived(outputs ?? {})

  const VIEWS = [
    { id: 'people', label: 'For people', lede: 'A profile anyone can read: what the product is, what it documents and where each statement comes from.' },
    { id: 'ai', label: 'For AI assistants', lede: 'The same statements as plain text, each with its basis. This is what an assistant reading the page receives.' },
    { id: 'data', label: 'Structured data', lede: 'What software reads: SSTIM’s record, served at the persistent identifier, and the schema.org description search engines read in this page.' },
    { id: 'graph', label: 'Knowledge graph', lede: 'Where the product connects to SSTIM’s shared terms, and through them to protocols, evidence and other products.' },
    { id: 'code', label: 'Code', lede: 'Examples a developer can run unchanged against the live identifier. Each was run before publication.' },
  ]

  let selected = $state('people')
  let enhanced = $state(false)
  let format = $state('turtle')
  const tabs = {}

  onMount(() => { enhanced = true })

  const digest = $derived(profileDigest(profile))
  const schema = $derived(JSON.stringify(profileJsonLd(profile, pathname), null, 2))
  const dataText = $derived(format === 'turtle' ? profile.turtle : schema)
  const examples = $derived(developerExamples(profile))

  function onKeydown(event) {
    const index = VIEWS.findIndex(view => view.id === selected)
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    let next = null
    if (step) next = VIEWS[(index + step + VIEWS.length) % VIEWS.length]
    if (event.key === 'Home') next = VIEWS[0]
    if (event.key === 'End') next = VIEWS.at(-1)
    if (!next) return
    event.preventDefault()
    selected = next.id
    tabs[next.id]?.focus()
  }

  function download() {
    const type = format === 'turtle' ? 'text/turtle' : 'application/ld+json'
    const name = `${profile.path.replaceAll('/', '-')}.${format === 'turtle' ? 'ttl' : 'jsonld'}`
    const url = URL.createObjectURL(new Blob([dataText], { type }))
    const link = Object.assign(document.createElement('a'), { href: url, download: name })
    link.click()
    URL.revokeObjectURL(url)
  }
</script>

<div class="views" class:enhanced>
  {#if enhanced}
    <div class="tablist" role="tablist" aria-label="Forms of the same record" tabindex="-1" onkeydown={onKeydown}>
      {#each VIEWS as view (view.id)}
        <button
          bind:this={tabs[view.id]}
          type="button"
          role="tab"
          id="tab-{view.id}"
          aria-selected={selected === view.id}
          aria-controls="panel-{view.id}"
          tabindex={selected === view.id ? 0 : -1}
          onclick={() => { selected = view.id }}
        >{view.label}</button>
      {/each}
    </div>
  {/if}

  {#each VIEWS as view (view.id)}
    <section
      class="panel"
      id="panel-{view.id}"
      role={enhanced ? 'tabpanel' : undefined}
      aria-labelledby={enhanced ? `tab-${view.id}` : `heading-${view.id}`}
      hidden={enhanced && selected !== view.id}
    >
      {#if !enhanced}<h3 id="heading-{view.id}">{view.label}</h3>{/if}
      <p class="lede">{view.lede}</p>

      {#if view.id === 'people'}
        <ProductProfile {profile} headingLevel={enhanced ? 3 : 4} />
        <p class="more"><a href={profile.links.page}>Open the profile page for {profile.label}</a></p>
      {:else if view.id === 'ai'}
        <div class="code-head">
          <span>Plain text, generated from the profile</span>
          {#if enhanced}<CopyButton text={digest} />{/if}
        </div>
        <pre class="digest"><code>{digest}</code></pre>
        <ul class="notes">
          <li>Every page here is prerendered HTML, listed in the Workbench’s <a href={applicationRoute('/llms.txt')} rel="external">llms.txt</a>, so assistants that read the web meet these statements with their labels.</li>
          <li>SSTIM Reference gives assistants SSTIM’s definitions for each mapped term, and its directory search returns a recorded product with its record and profile page.</li>
          {#if profile.reported?.aiAccess.length}
            <li>Separately, the product operates its own access for assistants: {#each profile.reported.aiAccess as item, index (item.url)}{index ? ', ' : ''}<a href={item.url} rel="external">{item.label}</a>{/each}.</li>
          {/if}
        </ul>
      {:else if view.id === 'data'}
        <div class="code-head">
          <div class="formats" role="group" aria-label="Format">
            <button type="button" class:active={format === 'turtle'} aria-pressed={format === 'turtle'} onclick={() => { format = 'turtle' }}>SSTIM record (Turtle)</button>
            <button type="button" class:active={format === 'schema'} aria-pressed={format === 'schema'} onclick={() => { format = 'schema' }}>schema.org (JSON-LD)</button>
          </div>
          {#if enhanced}
            <span class="tools"><CopyButton text={dataText} /><button type="button" class="download" onclick={download}>Download</button></span>
          {/if}
        </div>
        {#if enhanced}
          <pre><code>{dataText}</code></pre>
        {:else}
          <pre><code>{profile.turtle}</code></pre>
          <pre><code>{schema}</code></pre>
        {/if}
        <p class="note">
          The Turtle is SSTIM’s record exactly as <code>{profile.iri}</code> serves it to a client asking for
          <code>text/turtle</code>; asking for <code>application/ld+json</code> returns the same statements as JSON-LD.
          The schema.org description carries the record’s identity only, never the product-reported statements.
        </p>
      {:else if view.id === 'graph'}
        <RelationshipMap {profile} />
      {:else if view.id === 'code'}
        <div class="examples">
          {#each examples as example (example.id)}
            <article class="example">
              <div class="code-head">
                <strong>{example.label}</strong>
                {#if enhanced}<CopyButton text={example.code} />{/if}
              </div>
              <p class="note">{example.note}</p>
              <pre><code>{example.code}</code></pre>
              {#if shown[example.id]}
                <p class="output-label">Output{outputsDate ? `, run ${outputsDate}` : ''}</p>
                <pre class="output"><code>{shown[example.id]}</code></pre>
              {/if}
            </article>
          {/each}
        </div>
        <p class="more">
          <a href={applicationRoute('/sparql/?example=catalog-implementations')}>Run a SPARQL query over every product record in your browser</a>
        </p>
      {/if}
    </section>
  {/each}
</div>

<style>
  .views { display: grid; gap: 0.9rem; }
  .tablist {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    padding: 0.3rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: calc(var(--app-radius) * 1.6);
    background: var(--app-surface-2);
  }
  .tablist button {
    flex: 1 1 auto;
    width: auto;
    margin: 0;
    padding: 0.5rem 0.8rem;
    border: 0;
    border-radius: var(--app-radius);
    background: none;
    color: var(--app-text);
    font-size: 0.84rem;
    font-weight: 650;
  }
  .tablist button[aria-selected='true'] { background: var(--app-surface); color: var(--app-text-strong); box-shadow: 0 1px 3px color-mix(in srgb, var(--app-text-strong) 14%, transparent); }
  .tablist button:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 1px; }
  .panel { display: grid; gap: 0.7rem; }
  .panel[hidden] { display: none; }
  .views:not(.enhanced) .panel + .panel { padding-top: 1rem; border-top: var(--app-border-width) solid var(--app-border); }
  .panel h3 { margin: 0; color: var(--app-text-strong); font-size: 1.05rem; }
  .lede { max-width: 78ch; margin: 0; color: var(--app-muted); font-size: 0.88rem; line-height: 1.55; }
  .more { margin: 0; font-weight: 650; font-size: 0.88rem; }
  .code-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.8rem; color: var(--app-muted); }
  .formats { display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .formats button, .download {
    width: auto;
    margin: 0;
    padding: 0.25rem 0.6rem;
    border: 1px solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    color: var(--app-text);
    font-size: 0.76rem;
    font-weight: 650;
  }
  .formats button.active { border-color: var(--app-accent); color: var(--app-accent); }
  .tools { display: inline-flex; gap: 0.35rem; }
  pre { margin: 0; max-height: 26rem; padding: 0.8rem 0.95rem; overflow: auto; border-radius: var(--app-radius); font-size: 0.74rem; line-height: 1.5; }
  .digest { white-space: pre-wrap; }
  .notes { display: grid; gap: 0.35rem; margin: 0; padding-left: 1.1rem; font-size: 0.84rem; line-height: 1.55; }
  .note { margin: 0; color: var(--app-muted); font-size: 0.78rem; line-height: 1.5; }
  .examples { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 0.8rem; }
  .example { display: grid; align-content: start; gap: 0.45rem; margin: 0; padding: 0.85rem; border: var(--app-border-width) solid var(--app-border); border-radius: var(--app-radius); box-shadow: none; }
  .example strong { color: var(--app-text-strong); font-size: 0.88rem; }
  .output-label { margin: 0.2rem 0 0; color: var(--app-muted); font-size: 0.7rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  .output { background: color-mix(in srgb, var(--app-ok) 6%, var(--app-surface)); }
</style>
