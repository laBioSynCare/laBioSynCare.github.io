<script>
  // Title, description and share metadata for a page that is linked from
  // outside the Workbench (a PDF, an email, a chat), where the link preview is
  // the first thing a reader sees. Rendered at prerender time, like
  // StructuredData and CanonicalLink, so crawlers and link unfurlers that run
  // no JavaScript still read it. `jsonLd` is an already serialized string.
  import { page } from '$app/state'
  import { canonicalPageUrl } from '../../config/applicationUrls.js'

  const { title, description, type = 'website', jsonLd = null } = $props()

  const url = $derived(page.status === 200 ? canonicalPageUrl(page.url.pathname) : null)
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta property="og:type" content={type} />
  <meta property="og:site_name" content="SSTIM Workbench" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  {#if url}<meta property="og:url" content={url} />{/if}
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  {#if jsonLd}
    {@html `<script type="application/ld+json">${jsonLd}<\/script>`}
  {/if}
</svelte:head>
