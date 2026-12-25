<script>
  import { explain, search } from '../../../packages/sstim-js/src/terms.js'
  import { applicationAsset, applicationRoute } from '../../config/applicationUrls.js'
  import { RELEASE_VERSION as release } from '../entrance/releaseMetadata.js'

  const relationLabels = {
    broader: 'More general terms',
    narrower: 'More specific terms',
    related: 'Related terms',
    relatedMatch: 'Related entries in other references',
    closeMatch: 'Closely matching entries',
    exactMatch: 'Exactly matching entries',
    inScheme: 'Vocabulary collections',
    topConceptOf: 'Collections where this is a starting point',
  }

  let query = $state('binaural beats')
  let matches = $state([])
  let term = $state(null)
  let busy = $state(false)
  let message = $state('')
  let groups = $derived.by(() => {
    const byRelation = new Map()
    for (const { relation, iri } of term?.relationships ?? []) {
      if (!byRelation.has(relation)) byRelation.set(relation, [])
      byRelation.get(relation).push(iri)
    }
    return [...byRelation]
  })

  function targetLabel(iri) {
    return matches.find(match => match.iri === iri)?.label || iri.split(/[#/]/).at(-1) || iri
  }

  function referenceOptions() {
    // The static build generates the API beside the manual. Vite dev uses the
    // public API because the generation step only runs after a static build.
    return import.meta.env.DEV ? { release } : {
      release, api: new URL(applicationAsset('/api/v1/'), window.location.origin).href,
    }
  }

  async function find(event) {
    event.preventDefault()
    if (busy) return
    busy = true
    matches = []
    term = null
    message = ''
    try {
      matches = await search(query, { ...referenceOptions(), limit: 6 })
      message = matches.length
        ? `${matches.length} matches shown. Choose one to read its entry.`
        : 'No matches. Try a shorter word such as “tactile”.'
    } catch (error) {
      message = `The lookup could not finish. ${error.message}`
    } finally {
      busy = false
    }
  }

  async function open(iri) {
    if (busy) return
    busy = true
    term = null
    message = ''
    try {
      term = await explain(iri, referenceOptions())
      message = `Opened ${term.label}.`
    } catch (error) {
      message = `The entry could not load. ${error.message}`
    } finally {
      busy = false
    }
  }
</script>

<section id="term-lookup" aria-labelledby="lookup-heading">
  <h2 id="lookup-heading">Look up a term in your browser</h2>
  <p>Try “binaural beats”, “tactile” or “alpha”. Open a result to read its definition and see how many links it has. The lookup uses SSTIM {release}.</p>
  <form onsubmit={find}>
    <label for="term-search">Word or phrase</label>
    <div class="search-row">
      <input id="term-search" type="search" bind:value={query} required minlength="2" maxlength="160" />
      <button type="submit" disabled={busy}>Search</button>
    </div>
  </form>
  <p class="status" role="status">{busy ? 'Reading SSTIM…' : message}</p>

  {#if matches.length}
    <ul class="matches">
      {#each matches as match (match.iri)}
        <li><button type="button" class="outline" aria-pressed={term?.iri === match.iri} disabled={busy} onclick={() => open(match.iri)}>{match.label}</button></li>
      {/each}
    </ul>
  {/if}

  {#if term}
    <div class="term">
      <h3>{term.label}</h3>
      <p>{term.definition ?? 'This entry has a name and a term link.'}</p>
      <a href={term.iri}>Open term in the reference</a>
      <h4>{term.relationships.length} {term.relationships.length === 1 ? 'link' : 'links'} on this record</h4>
      {#if groups.length}
        <dl>
          {#each groups as [relation, targets] (relation)}
            <dt>{relationLabels[relation] ?? relation} ({targets.length})</dt>
            {#each targets as target}
              <dd>
                {#if /^https?:\/\//.test(target)}
                  <a href={target}>{targetLabel(target)}</a>
                {:else}
                  {target}
                {/if}
              </dd>
            {/each}
          {/each}
        </dl>
      {/if}
    </div>
  {/if}
  <p class="browse"><a href={applicationRoute('/graph/')}>Browse more connections in Graph Navigator</a></p>
</section>

<style>
  section { border: 1px solid var(--app-border); background: var(--app-surface); padding: clamp(1rem, 3vw, 1.6rem); margin: 0 0 2rem; scroll-margin-top: 5rem; }
  h2 { font-size: 1.4rem; margin: 0 0 .65rem; }
  h3, h4 { margin: 0 0 .55rem; }
  h4 { font-size: 1rem; margin-top: 1rem; }
  p, dd { line-height: 1.6; }
  label { font-size: .85rem; font-weight: 650; }
  .search-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .55rem; }
  .search-row input, .search-row button { margin: 0; }
  .status { color: var(--app-muted); font-size: .85rem; margin: .55rem 0 0; }
  .matches { display: flex; flex-wrap: wrap; gap: .45rem; padding: 0; margin: .7rem 0; }
  .matches li { list-style: none; }
  .matches button { font-size: .85rem; margin: 0; padding: .35rem .7rem; }
  .matches button[aria-pressed='true'] { background: var(--app-accent-soft); }
  .term { border-top: 1px solid var(--app-border); margin: 1rem 0 0; padding-top: 1rem; }
  dl { margin-bottom: 0; }
  dt { font-weight: 650; margin-top: .55rem; }
  dd { margin-left: 1rem; overflow-wrap: anywhere; }
  a { color: var(--app-accent); }
  .browse { margin: 1rem 0 0; font-size: .85rem; }
</style>
