<script>
  import { page } from '$app/state'
  import { applicationRoute } from '../../../config/applicationUrls.js'
  import { issueDraftUrl } from '../../../ui/ecosystem/directoryState.js'
  import ProductProfile from '../../../ui/ecosystem/profile/ProductProfile.svelte'
  import StatusLadder from '../../../ui/ecosystem/profile/StatusLadder.svelte'
  import { jsonLdScript, profileJsonLd, statusLadder } from '../../../ui/ecosystem/profileModel.js'
  import PageMeta from '../../../ui/seo/PageMeta.svelte'

  const { data } = $props()
  const profile = $derived(data.profile)
  const reported = $derived(profile.reported)

  const description = $derived(reported
    ? `${profile.label} in SSTIM: its persistent identifier and record, the techniques and senses its own documentation names mapped to SSTIM terms, and what has and has not been checked.`
    : `${profile.label} in SSTIM: its persistent identifier, its implementation record, and what has and has not been checked.`)

  const correction = $derived(issueDraftUrl(`Product profile: ${profile.label}`, [
    `Profile: ${profile.iri}`,
    '## What should change?',
    '## Public source for the change',
    '## Your relationship to this product (optional)',
  ].join('\n\n')))
</script>

<PageMeta
  title="{profile.label}: product profile | SSTIM Workbench"
  {description}
  type="profile"
  jsonLd={jsonLdScript(profileJsonLd(profile, page.url.pathname))}
/>

<main class="profile-page">
  <nav class="crumbs" aria-label="Breadcrumb">
    <a href={applicationRoute('/ecosystem/')}>Ecosystem</a>
    <span aria-hidden="true">/</span>
    <a href={applicationRoute('/ecosystem/directory/')}>Directory</a>
    <span aria-hidden="true">/</span>
    <span aria-current="page">Product profile</span>
  </nav>

  {#if reported?.affiliation}
    <p class="disclosure"><strong>Disclosure.</strong> {reported.affiliation}</p>
  {/if}

  <ProductProfile {profile} headingLevel={1} />

  <section class="section" aria-labelledby="checked-heading">
    <h2 id="checked-heading">What has been checked</h2>
    <p class="lede">
      Being in SSTIM can mean six different things. This is where {profile.label} stands on each,
      {reported ? `as of ${reported.checked}` : 'from its record'}.
    </p>
    <StatusLadder steps={statusLadder(profile)} />
  </section>

  <section class="section" aria-labelledby="use-heading">
    <h2 id="use-heading">Use this record</h2>
    <p class="lede">
      The identifier is permanent. Asked for data, it answers with SSTIM’s record of this product;
      opened in a browser, it shows the record in the knowledge graph.
    </p>
    <ul class="uses">
      <li><a href={profile.links.graph} rel="external">Open it in the knowledge graph</a></li>
      <li><a href={applicationRoute('/sparql/?example=catalog-implementations')}>Query every product record with SPARQL</a></li>
      <li><a href={applicationRoute('/ecosystem/showcase/#views')}>See the same record as data, graph and code</a></li>
    </ul>
    <pre><code>curl -sL -H 'Accept: text/turtle' {profile.iri}</code></pre>
    <details>
      <summary>The record, in Turtle</summary>
      <pre><code>{profile.turtle}</code></pre>
    </details>
  </section>

  <section class="section closing" aria-labelledby="correct-heading">
    <h2 id="correct-heading">Correct this profile</h2>
    <p>
      The product’s owner, or anyone with a public source, can ask for a correction. The link opens a
      prefilled public GitHub issue you review before sending.
    </p>
    <nav class="actions" aria-label="Profile actions">
      <a class="primary" href={correction} rel="external">Suggest a correction</a>
      <a href={applicationRoute('/ecosystem/showcase/')}>How product profiles work</a>
      <a href={applicationRoute('/ecosystem/directory/')}>Sensory stimulation directory</a>
    </nav>
  </section>
</main>

<style>
  .profile-page {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
    max-width: 1040px;
    margin: 0 auto;
    padding: 1.5rem 1.1rem 6rem;
    color: var(--app-text);
  }
  .crumbs { display: flex; flex-wrap: wrap; justify-content: flex-start; padding: 0; gap: 0.4rem; color: var(--app-muted); font-size: 0.8rem; }
  .crumbs a { color: var(--app-accent); }
  .disclosure {
    margin: 0;
    padding: 0.7rem 0.9rem;
    border-left: 3px solid var(--app-warn);
    border-radius: var(--app-radius);
    background: color-mix(in srgb, var(--app-warn) 7%, var(--app-surface));
    font-size: 0.84rem;
    line-height: 1.55;
  }
  .section { padding-top: 1.4rem; border-top: var(--app-border-width) solid var(--app-border); }
  .section h2 { margin: 0 0 0.4rem; color: var(--app-text-strong); font-size: 1.3rem; }
  .lede { max-width: 76ch; margin: 0 0 0.9rem; font-size: 0.9rem; line-height: 1.6; }
  .uses { display: flex; flex-wrap: wrap; gap: 0.4rem 1.2rem; margin: 0 0 0.8rem; padding: 0; list-style: none; font-weight: 650; font-size: 0.88rem; }
  .uses li { margin: 0; list-style: none; }
  pre { margin: 0.5rem 0 0; padding: 0.75rem 0.9rem; overflow-x: auto; border-radius: var(--app-radius); font-size: 0.76rem; }
  details { margin-top: 0.7rem; }
  summary { cursor: pointer; font-weight: 650; font-size: 0.86rem; }
  .closing p { max-width: 72ch; font-size: 0.9rem; }
  .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .actions a {
    padding: 0.5rem 0.85rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    color: var(--app-text-strong);
    font-size: 0.84rem;
    font-weight: 650;
    text-decoration: none;
  }
  .actions a.primary { border-color: var(--app-accent); background: var(--app-accent); color: var(--app-on-accent); }
</style>
