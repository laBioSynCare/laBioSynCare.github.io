<script>
  import { onMount, tick } from 'svelte'
  import { afterNavigate, replaceState } from '$app/navigation'
  import { applicationAsset, applicationRoute, canonicalPageUrl } from '../../../config/applicationUrls.js'
  import { DOMAIN_REVIEW_STATUSES } from '../../../ui/ecosystem/architecture.js'
  import {
    DIRECTORY_SORTS,
    EMPTY_STATE,
    PROFILE_REQUEST_URL,
    PROPOSAL_URL,
    correctionUrl,
    findEntries,
    isFiltered,
    readDirectoryState,
    sortEntries,
    writeDirectoryState,
  } from '../../../ui/ecosystem/directoryState.js'
  import { fetchLiveAgents } from '../../../ui/ecosystem/liveAgents.js'
  import { implementationPath } from '../../../ui/ecosystem/implementationRecords.js'
  import { profileRoute } from '../../../ui/ecosystem/profileModel.js'
  import {
    DIRECTORY_ERAS,
    DIRECTORY_KINDS,
    DIRECTORY_MODALITIES,
    DIRECTORY_REVIEWED,
    STAKEHOLDERS,
  } from '../../../ui/ecosystem/stakeholderDirectory.js'
  import { W3C_GROUP_URL, ghBlob } from '../../../ui/externalLinks.js'
  import PageMeta from '../../../ui/seo/PageMeta.svelte'

  const kindById = new Map(DIRECTORY_KINDS.map(kind => [kind.id, kind]))
  const modalityById = new Map(DIRECTORY_MODALITIES.map(modality => [modality.id, modality]))
  const eraById = new Map(DIRECTORY_ERAS.map(era => [era.id, era]))
  const reviewById = new Map(DOMAIN_REVIEW_STATUSES.map(status => [status.id, status]))
  const listedAgents = new Set(STAKEHOLDERS.filter(entry => entry.agent).map(entry => entry.agent))
  // Offer only the review states the data uses, so no option leads nowhere.
  const reviewOptions = DOMAIN_REVIEW_STATUSES.filter(status => STAKEHOLDERS.some(entry => entry.review === status.id))
  const recordCount = STAKEHOLDERS.filter(entry => entry.implementation).length
  const profileNames = STAKEHOLDERS.filter(entry => entry.implementation).map(entry => entry.name)
  // The address a correction names, before the browser can say where it is.
  const directoryUrl = canonicalPageUrl(applicationRoute('/ecosystem/directory/')) ?? applicationRoute('/ecosystem/directory/')

  let filters = $state({ ...EMPTY_STATE })
  let ready = $state(false)
  let copied = $state('')
  let shareStatus = $state('')

  // null while loading, a Map once read, an Error when the store cannot be reached.
  let live = $state(null)
  const liveAgents = $derived(live instanceof Map ? live : null)

  function inGraph(entry) {
    return Boolean(entry.agent && liveAgents?.has(entry.agent))
  }

  function hasRecord(entry) {
    return Boolean(entry.implementation) || inGraph(entry)
  }

  function graphLink(path) {
    return `${applicationRoute('/graph/')}?layer=ecosystem#sstim-${path.replace('/', ':')}`
  }

  function pageUrl() {
    return typeof window === 'undefined' ? '' : `${window.location.origin}${window.location.pathname}`
  }

  const found = $derived(findEntries(STAKEHOLDERS, filters, hasRecord))
  const visible = $derived(sortEntries(found.entries, filters.sort))
  const filtered = $derived(isFiltered(filters))
  const graphCount = $derived(liveAgents ? STAKEHOLDERS.filter(inGraph).length : 0)

  const unlisted = $derived(liveAgents
    ? [...liveAgents.values()]
        .filter(agent => !listedAgents.has(agent.path))
        .sort((a, b) => a.name.localeCompare(b.name))
    : [])

  // The router exists only once hydration has finished, and replaceState
  // throws before then, so the URL sync starts from the first afterNavigate,
  // which SvelteKit calls after it, never from onMount.
  afterNavigate(() => { ready = true })

  onMount(async () => {
    filters = readDirectoryState(window.location.search)
    fetchLiveAgents().then(agents => { live = agents }, error => { live = error })

    // A link to one entry must reach it even when a shared filter hides it.
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id && STAKEHOLDERS.some(entry => entry.id === id)) {
      if (!visible.some(entry => entry.id === id)) filters = { ...EMPTY_STATE, sort: filters.sort }
      await tick()
      document.getElementById(id)?.scrollIntoView({ block: 'center' })
    }
  })

  // Keep the address bar in step with the filters, so the URL is always the
  // view: copy it, bookmark it, or paste it into a document.
  $effect(() => {
    if (!ready) return
    const search = writeDirectoryState(filters)
    if (search !== window.location.search) replaceState(`${window.location.pathname}${search}${window.location.hash}`, {})
  })

  function clearFilters() {
    filters = { ...EMPTY_STATE, sort: filters.sort }
  }

  async function copy(text, key) {
    try {
      await navigator.clipboard.writeText(text)
      copied = key
    } catch {
      copied = ''
    }
  }

  async function copyView() {
    try {
      await navigator.clipboard.writeText(`${pageUrl()}${writeDirectoryState(filters)}`)
      shareStatus = 'Link to this view copied.'
    } catch {
      shareStatus = 'Copy the address from the address bar; it always matches this view.'
    }
  }
</script>

<PageMeta
  title="Sensory stimulation directory | SSTIM Workbench"
  description="Search companies, products, laboratories, researchers, societies, standards and projects working with sensory stimulation, filtered by kind and sense, each from a public source, with links into SSTIM's knowledge graph."
/>

<main class="directory-page">
  <header class="hero">
    <p class="eyebrow">SSTIM ecosystem</p>
    <h1>Sensory stimulation directory</h1>
    <p class="lede">
      Find the companies, products, laboratories, researchers, societies, standards and projects
      working with sensory stimulation, through sound, light, touch, movement and electrical or
      magnetic fields. Filter by kind and by sense, share any view as a link, and follow entries
      into SSTIM’s knowledge graph.
    </p>
    <p class="hero-note">
      {STAKEHOLDERS.length} entries, each listed from one public source. A listing records relevance to
      the field: it is not an endorsement, partnership or adoption, and it says nothing about whether
      a product is safe or effective. <a href="#how-listing-works">How listing works</a>
    </p>
    <nav class="hero-actions" aria-label="Directory actions">
      <a class="primary" href="#take-part">Add or correct an entry</a>
      <a href={applicationRoute('/ecosystem/showcase/')}>See a product example</a>
      <a href={applicationRoute('/graph/') + '?layer=ecosystem'}>Open the knowledge graph</a>
    </nav>
  </header>

  <section class="controls" aria-label="Search and filter the directory">
    <label class="search">
      <span>Search</span>
      <input type="search" bind:value={filters.query} placeholder="Name, sense, field or country" />
    </label>
    <label>
      <span>Kind</span>
      <select bind:value={filters.kind}>
        <option value="">All kinds</option>
        {#each DIRECTORY_KINDS as option (option.id)}
          <option value={option.id}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label>
      <span>Sense or field</span>
      <select bind:value={filters.modality}>
        <option value="">All</option>
        {#each DIRECTORY_MODALITIES as option (option.id)}
          <option value={option.id}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label>
      <span>Domain review</span>
      <select bind:value={filters.review}>
        <option value="">All</option>
        {#each reviewOptions as option (option.id)}
          <option value={option.id}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label>
      <span>Status</span>
      <select bind:value={filters.era}>
        <option value="">Any</option>
        {#each DIRECTORY_ERAS as option (option.id)}
          <option value={option.id}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label>
      <span>Sort</span>
      <select bind:value={filters.sort}>
        {#each DIRECTORY_SORTS as option (option.id)}
          <option value={option.id}>{option.label}</option>
        {/each}
      </select>
    </label>
    <label class="check">
      <input type="checkbox" bind:checked={filters.recorded} />
      <span>Only entries with a record in SSTIM</span>
    </label>
  </section>

  <div class="tally" aria-live="polite">
    <p>
      {found.closest ? 'No entry has all of these words. Showing the closest' : 'Showing'} {visible.length} of {STAKEHOLDERS.length}.
      {#if live === null}
        Reading the live SSTIM graph…
      {:else if liveAgents}
        {graphCount} {graphCount === 1 ? 'is' : 'are'} in the live graph; {recordCount}
        {recordCount === 1 ? 'has' : 'have'} a product record.
      {:else}
        The live SSTIM graph could not be read, so live-graph membership is not shown.
      {/if}
    </p>
    <div class="tally-actions">
      {#if filtered}
        <button type="button" class="link-button" onclick={clearFilters}>Clear filters</button>
      {/if}
      {#if ready}
        <button type="button" class="link-button" onclick={copyView}>Copy link to this view</button>
      {/if}
      {#if shareStatus}<span class="share-status">{shareStatus}</span>{/if}
    </div>
  </div>

  <ul class="entries">
    {#each visible as entry (entry.id)}
      <li id={entry.id} class="entry" class:recorded={hasRecord(entry)} class:related={entry.review === 'related'}>
        <div class="entry-top">
          <span class="entry-kind">{kindById.get(entry.kind).label}{entry.country ? ` · ${entry.country}` : ''}</span>
          {#if entry.implementation}
            <a class="badge record" href={profileRoute(implementationPath(entry.implementation))}>Product profile</a>
          {:else if inGraph(entry)}
            <a class="badge record" href={graphLink(entry.agent)} rel="external">In the SSTIM graph</a>
          {/if}
        </div>
        <h2>{entry.name}</h2>
        <p>{entry.summary}</p>
        <div class="badges">
          {#each entry.modalities as id (id)}
            <span class="badge">{modalityById.get(id).label}</span>
          {/each}
          <span class="badge review">{reviewById.get(entry.review).label}</span>
          {#if entry.era !== 'active'}
            <span class="badge era">{eraById.get(entry.era).label}</span>
          {/if}
        </div>
        <div class="entry-links">
          <a href={entry.url} rel="external">Source</a>
          <a href={correctionUrl(entry, `${ready ? pageUrl() : directoryUrl}#${entry.id}`)} rel="external">Suggest a correction</a>
          {#if ready}
            <button type="button" class="link-button" onclick={() => copy(`${pageUrl()}#${entry.id}`, entry.id)}>
              {copied === entry.id ? 'Link copied' : 'Copy link'}
            </button>
          {:else}
            <a href={`#${entry.id}`}>Link to this entry</a>
          {/if}
        </div>
      </li>
    {:else}
      <li class="empty">
        No entry matches these filters.
        <button type="button" class="link-button" onclick={clearFilters}>Clear filters</button>
      </li>
    {/each}
  </ul>

  {#if unlisted.length && !filtered}
    <section class="live-only">
      <h2>Also in the live SSTIM graph</h2>
      <p>
        These agents have records in the live graph but no directory entry. Their details come
        from the graph itself, so they change, or disappear, when the graph does.
      </p>
      <ul class="entries">
        {#each unlisted as agent (agent.iri)}
          <li class="entry recorded">
            <div class="entry-top">
              <span class="entry-kind">{agent.kind === 'person' ? 'Person' : 'Organization'}</span>
              <a class="badge record" href={graphLink(agent.path)} rel="external">In the SSTIM graph</a>
            </div>
            <h2>{agent.name}</h2>
            {#if agent.description}<p>{agent.description}</p>{/if}
            {#if agent.url}<div class="entry-links"><a href={agent.url} rel="external">Source</a></div>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <section id="take-part" class="take-part" aria-labelledby="take-part-heading">
    <h2 id="take-part-heading">Is your organization or product here?</h2>
    <p class="section-lede">
      Anyone can propose, correct or remove an entry, including the people and organizations listed.
      Each link opens a prefilled public issue on GitHub that you review before sending; a GitHub
      account is needed, and nothing is sent until you submit it.
    </p>
    <ol class="steps">
      <li>
        <strong>Find your entry.</strong>
        <span>Search above. Every entry has its own link to share with colleagues.</span>
      </li>
      <li>
        <strong>Correct or remove it.</strong>
        <span>Use <em>Suggest a correction</em> on the entry. A removal request is honored in the next update.</span>
      </li>
      <li>
        <strong>Propose a new entry.</strong>
        <span><a href={PROPOSAL_URL} rel="external">Propose an organization, product or project</a> with one public source.</span>
      </li>
      <li>
        <strong>Describe your technology in full.</strong>
        <span>
          <a href={PROFILE_REQUEST_URL} rel="external">Ask for a product profile</a>: the techniques, senses and
          platforms you document, mapped to SSTIM terms, like the
          <a href={applicationRoute('/ecosystem/showcase/')}>worked example</a>. You review the exact text first.
        </span>
      </li>
      <li>
        <strong>Know what happens next.</strong>
        <span>
          A curator checks the source and replies on the issue. Records in SSTIM’s graph follow the
          <a href={ghBlob('docs/decisions/0062-sensory-stimulation-ecosystem-contributor.md')} rel="external">listing and notification rules</a>;
          product records follow the <a href={ghBlob('docs/ecosystem/IMPLEMENTATION_PUBLICATION.md')} rel="external">implementation publication procedure</a>.
        </span>
      </li>
    </ol>
  </section>

  <section id="how-listing-works" class="how" aria-labelledby="how-heading">
    <h2 id="how-heading">How listing works</h2>
    <dl>
      <div>
        <dt>Listed</dt>
        <dd>
          Every entry. It records relevance to the field from one public source, checked when the entry
          was added. It does not mean anyone was contacted, agreed to be listed, endorses SSTIM or conforms
          to it, and it says nothing about safety or effectiveness.
        </dd>
      </div>
      <div>
        <dt>In the SSTIM graph</dt>
        <dd>
          The organization or person also has a sourced relationship record in SSTIM’s live graph, which
          they are invited to review. The page reads the graph when it loads.
        </dd>
      </div>
      <div>
        <dt>Product profile</dt>
        <dd>
          The product has a committed implementation record with a persistent identifier, and its owner’s
          public documentation is quoted and mapped to SSTIM terms. Today: {profileNames.join(', ')}.
          An entry states any affiliation with SSTIM’s maintainer in its own text. Profiles of
          independently owned products are invited on the same terms.
        </dd>
      </div>
    </dl>
    <p class="how-note">
      Entries are listed in the order you choose; none is promoted. Different entries show different detail
      only because SSTIM holds different records for them.
    </p>
    <p class="how-note">
      Software can read the whole directory as <a href={applicationAsset('/ecosystem/directory/index.json')} rel="external">one JSON document</a>,
      in name order, with each implementation record and its profile page.
    </p>
  </section>

  <footer class="page-footer">
    <span>Sources checked {DIRECTORY_REVIEWED}, or on the date an entry was added.</span>
    <a href={applicationRoute('/ecosystem/integration/')}>Integration and resources</a>
    <a href={applicationRoute('/ecosystem/')}>SSTIM ecosystem</a>
    <a href={W3C_GROUP_URL} rel="external">W3C Community Group</a>
  </footer>
</main>

<style>
  .directory-page {
    max-width: 1120px;
    margin: 0 auto;
    padding: 1.5rem 1rem 6rem;
    color: var(--app-text);
    font-family: var(--app-font-ui);
  }

  .hero {
    padding: clamp(1.25rem, 4vw, 2.25rem);
    border: var(--app-border-width) solid var(--app-border);
    border-radius: calc(var(--app-radius) * 1.6);
    background: linear-gradient(145deg, var(--app-surface), var(--app-surface-2));
  }
  .eyebrow,
  .entry-kind {
    font-size: 0.68rem;
    font-weight: 750;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .eyebrow { margin: 0 0 0.35rem; color: var(--app-accent); }
  .hero h1 { margin: 0; color: var(--app-text-strong); font-size: clamp(1.8rem, 5vw, 2.6rem); line-height: 1.1; }
  .lede { max-width: 72ch; margin: 0.8rem 0 0.6rem; font-size: 1.02rem; line-height: 1.6; }
  .hero-note { max-width: 80ch; margin: 0; color: var(--app-muted); font-size: 0.86rem; line-height: 1.55; }
  .hero-actions { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 0.5rem; margin-top: 1.1rem; }
  .hero-actions a {
    padding: 0.5rem 0.85rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    color: var(--app-text-strong);
    font-size: 0.82rem;
    font-weight: 650;
    text-decoration: none;
  }
  .hero-actions a.primary { border-color: var(--app-accent); background: var(--app-accent); color: var(--app-on-accent); }
  .hero-actions a:hover { border-color: var(--app-accent); }

  .controls {
    display: grid;
    grid-template-columns: minmax(200px, 2fr) repeat(5, minmax(120px, 1fr));
    gap: 0.7rem;
    align-items: end;
    margin-top: 1.5rem;
  }
  .controls label { display: grid; gap: 0.25rem; margin: 0; font-size: 0.74rem; font-weight: 650; color: var(--app-muted); }
  .controls input[type='search'],
  .controls select { width: 100%; margin: 0; font-size: 0.85rem; }
  .controls .check { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.45rem; }
  .controls .check input { margin: 0; }

  .tally { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem 1rem; margin: 0.9rem 0; color: var(--app-muted); font-size: 0.82rem; }
  .tally p { margin: 0; }
  .tally-actions { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.8rem; }
  .share-status { color: var(--app-text); }
  .link-button {
    width: auto;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--app-accent);
    font-size: 0.8rem;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
  }

  .entries {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .entry {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 1rem;
    border: var(--app-border-width) solid var(--app-border);
    border-left: 3px solid var(--app-visual);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    list-style: none;
    scroll-margin-top: calc(var(--app-header-height) + 1rem);
  }
  .entry:target { outline: 2px solid var(--app-accent); outline-offset: 2px; }
  .entry.related { border-left-color: var(--app-border); }
  .entry.recorded { border-left-color: var(--app-ok); }
  .entry-top { display: flex; justify-content: space-between; gap: 0.5rem; align-items: flex-start; }
  .entry-kind { color: var(--app-muted); }
  .entry h2 { margin: 0.3rem 0 0; color: var(--app-text-strong); font-size: 1.02rem; line-height: 1.3; }
  .entry p { flex: 1; margin: 0.5rem 0 0; font-size: 0.83rem; line-height: 1.55; }
  .badges { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: 0.7rem; }
  .badge {
    padding: 0.15rem 0.45rem;
    border: 1px solid var(--app-border);
    border-radius: 999px;
    color: var(--app-text);
    font-size: 0.66rem;
    font-weight: 650;
    white-space: nowrap;
  }
  .badge.review { color: var(--app-muted); }
  .badge.era { color: var(--app-warn); border-color: var(--app-warn); }
  .badge.record {
    flex-shrink: 0;
    color: var(--app-ok);
    background: color-mix(in srgb, var(--app-ok) 10%, var(--app-surface));
    border-color: var(--app-ok);
    text-decoration: none;
  }
  .entry-links { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.4rem 0.9rem; margin-top: 0.7rem; font-size: 0.78rem; }
  .entry-links a { color: var(--app-accent); font-weight: 600; }
  .empty { padding: 1rem; color: var(--app-muted); list-style: none; }

  .live-only { margin-top: 2.5rem; }
  .live-only > h2,
  .take-part h2,
  .how h2 { margin: 0; color: var(--app-text-strong); font-size: 1.3rem; }
  .live-only > p { max-width: 72ch; margin: 0.4rem 0 1rem; color: var(--app-muted); font-size: 0.84rem; line-height: 1.55; }

  .take-part,
  .how {
    margin-top: 2.5rem;
    padding-top: 1.75rem;
    border-top: var(--app-border-width) solid var(--app-border);
    scroll-margin-top: calc(var(--app-header-height) + 1rem);
  }
  .section-lede { max-width: 78ch; margin: 0.5rem 0 1rem; font-size: 0.9rem; line-height: 1.6; }
  .steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    gap: 0.7rem;
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }
  .steps li {
    display: grid;
    align-content: start;
    gap: 0.35rem;
    margin: 0;
    padding: 0.9rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    font-size: 0.83rem;
    line-height: 1.5;
    list-style: none;
    counter-increment: step;
  }
  .steps strong::before { content: counter(step) '. '; color: var(--app-accent); }
  .steps strong { color: var(--app-text-strong); }

  .how dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 0.7rem; margin: 1rem 0 0; }
  .how dl > div { padding: 0.9rem; border: var(--app-border-width) solid var(--app-border); border-radius: var(--app-radius); }
  .how dt { color: var(--app-text-strong); font-weight: 700; font-size: 0.9rem; }
  .how dd { margin: 0.35rem 0 0; font-size: 0.83rem; line-height: 1.55; }
  .how-note { max-width: 78ch; margin: 0.9rem 0 0; color: var(--app-muted); font-size: 0.82rem; }

  .page-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    justify-content: center;
    margin-top: 3rem;
    padding-top: 1rem;
    border-top: var(--app-border-width) solid var(--app-border);
    color: var(--app-muted);
    font-size: 0.78rem;
  }
  .page-footer a { color: var(--app-accent); }

  @media (max-width: 900px) {
    .controls { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .controls .search { grid-column: 1 / -1; }
  }

  @media (max-width: 520px) {
    .controls { grid-template-columns: 1fr 1fr; }
    .hero-actions a { width: 100%; text-align: center; }
  }
</style>
