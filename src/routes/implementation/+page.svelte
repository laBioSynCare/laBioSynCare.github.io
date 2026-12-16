<script>
  import { applicationRoute } from '../../config/applicationUrls.js'
  import { PROFILE_REQUEST_URL } from '../../ui/ecosystem/directoryState.js'
  import { profileRoute } from '../../ui/ecosystem/profileModel.js'
  import { ghBlob } from '../../ui/externalLinks.js'
  import PageMeta from '../../ui/seo/PageMeta.svelte'

  const { data } = $props()
</script>

<PageMeta
  title="Product records | SSTIM Workbench"
  description="Every product, device and software implementation SSTIM holds a record for, with a profile page per record: identity, persistent identifier, sources and what has been checked."
/>

<main class="records-page">
  <nav class="crumbs" aria-label="Breadcrumb">
    <a href={applicationRoute('/ecosystem/')}>Ecosystem</a> <span aria-hidden="true">/</span> <span>Product records</span>
  </nav>
  <h1>Product records</h1>
  <p class="lede">SSTIM holds a record for each product, device or software implementation below. Each record has a persistent identifier and a profile page that separates what SSTIM records from what the product’s owner publishes. Listed in name order.</p>

  <ul class="records">
    {#each data.profiles as profile (profile.iri)}
      <li>
        <h2><a href={profileRoute(profile.path)}>{profile.label}</a></h2>
        <p class="meta">
          {profile.kind}{#if profile.organization} · {profile.organization}{/if}{#if profile.partOf} · component of {profile.partOf}{/if}
        </p>
        <p>{profile.description}</p>
        {#if profile.platforms.length}<p class="meta">Platforms: {profile.platforms.join(', ')}</p>{/if}
        <p class="meta">
          {profile.reported ? `Owner-published profile, checked ${profile.reported.checked}. ${profile.reported.review}.` : 'Identity record only.'}
        </p>
        <p class="iri"><code>{profile.iri}</code></p>
      </li>
    {/each}
  </ul>

  <p class="note">All {data.profiles.length} records are projects of SSTIM’s maintainer, so this list is not yet a picture of the field. Records of independently owned products are invited and follow the same <a href={ghBlob('docs/ecosystem/IMPLEMENTATION_PUBLICATION.md')} rel="external">publication procedure</a>. The wider field, with no record needed, is in the <a href={applicationRoute('/ecosystem/directory/')}>sensory stimulation directory</a>.</p>

  <div class="actions">
    <a class="primary" href={applicationRoute('/ecosystem/showcase/')}>See a product example</a>
    <a href={PROFILE_REQUEST_URL} rel="external">Ask for a product profile</a>
    <a href={applicationRoute('/sparql/?example=catalog-implementations')}>Query the records</a>
  </div>
</main>

<style>
  .records-page { max-width: 960px; margin: 0 auto; padding: 1.4rem 1.1rem 6rem; color: var(--app-text); }
  .crumbs { display: flex; justify-content: flex-start; padding: 0; gap: 0.4rem; font-size: 0.8rem; color: var(--app-muted); }
  h1 { margin: 0.6rem 0 0; color: var(--app-text-strong); font-size: clamp(1.6rem, 3.4vw, 2.3rem); }
  .lede { max-width: 72ch; line-height: 1.6; }
  .records { display: grid; gap: 0.6rem; margin: 1.2rem 0; padding: 0; list-style: none; }
  .records li { margin: 0; padding: 0.85rem 1rem; border: var(--app-border-width) solid var(--app-border); border-radius: var(--app-radius); background: var(--app-surface); list-style: none; }
  .records h2 { margin: 0; font-size: 1.1rem; }
  .records p { margin: 0.3rem 0 0; font-size: 0.88rem; line-height: 1.5; }
  .meta { color: var(--app-muted); font-size: 0.8rem; }
  .iri code { font-size: 0.76rem; overflow-wrap: anywhere; }
  .note { max-width: 80ch; color: var(--app-muted); font-size: 0.86rem; line-height: 1.55; }
  .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
  .actions a { padding: 0.5rem 0.85rem; border: var(--app-border-width) solid var(--app-border); border-radius: var(--app-radius); background: var(--app-surface); color: var(--app-text-strong); font-size: 0.84rem; font-weight: 650; text-decoration: none; }
  .actions a.primary { border-color: var(--app-accent); background: var(--app-accent); color: var(--app-on-accent); }
  @media (max-width: 520px) { .actions a { width: 100%; text-align: center; } }
</style>
