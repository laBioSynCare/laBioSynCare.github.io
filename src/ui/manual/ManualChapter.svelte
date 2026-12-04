<script>
  import { applicationRoute } from '../../config/applicationUrls.js'
  import { MANUAL_CHAPTERS } from './chapters.js'
  import { FIRST_STEPS } from './firstSteps.js'
  import TermLookup from './TermLookup.svelte'
  let { chapter } = $props()

  const here = (url) => applicationRoute(url)
  // Graph fragments refer to loaded vocabulary terms, not HTML element IDs.
  const linkRelation = (url) => url.startsWith('/ontology/docs/') || url.startsWith('/graph/#') ? 'external' : url.startsWith('http') ? 'noopener noreferrer' : undefined
  let index = $derived(MANUAL_CHAPTERS.findIndex(c => c.id === chapter.id))
  let previous = $derived(MANUAL_CHAPTERS[index - 1])
  let next = $derived(MANUAL_CHAPTERS[index + 1])
  let firstSteps = $derived(FIRST_STEPS[chapter.id])
</script>

<svelte:head>
  <title>{chapter.title} | SSTIM Manual</title>
  <meta name="description" content={chapter.short} />
</svelte:head>

{#snippet chapterLinks()}
  <nav class="chapter-links" aria-label="Manual chapters">
    {#each MANUAL_CHAPTERS as item (item.id)}
      <a href={here('/manual/' + item.id + '/')} aria-current={item.id === chapter.id ? 'page' : undefined}>
        {item.title}
      </a>
    {/each}
  </nav>
{/snippet}

{#snippet recipeBody(recipe)}
  <p class="goal">{recipe.goal}</p>
  <ol class="steps">
    {#each recipe.steps as step}
      <li>{step}</li>
    {/each}
  </ol>
  {#if recipe.code}
    <div class="code-panel">
      <div class="code-label">{recipe.language}</div>
      <pre><code>{recipe.code}</code></pre>
    </div>
  {/if}
  {#if recipe.prompt}
    <div class="prompt-panel">
      <p class="prompt-label">Prompt for your AI assistant</p>
      <blockquote>{recipe.prompt}</blockquote>
    </div>
  {/if}
  {#if recipe.caution}
    <p class="caution">{recipe.caution}</p>
  {/if}
  {#if recipe.links?.length}
    <div class="recipe-links">
      {#each recipe.links as link}
        <a href={here(link.href)} rel={linkRelation(link.href)}>{link.label} <span aria-hidden="true">↗</span></a>
      {/each}
    </div>
  {/if}
{/snippet}

<main class="manual-page">
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href={here('/')}>SSTIM</a>
    <span aria-hidden="true">/</span>
    <a href={here('/manual/')}>Manual</a>
    <span aria-hidden="true">/</span>
    <span aria-current="page">{chapter.title}</span>
  </nav>

  <div class="columns">
    <aside class="sidebar">
      <p class="sidebar-title">Manual chapters</p>
      {@render chapterLinks()}
    </aside>
    <details class="chapter-menu">
      <summary>Manual chapters</summary>
      {@render chapterLinks()}
    </details>

    <article class="content">
      <div class="chapter-header">
        <h1>{chapter.title}</h1>
        <p class="lead">{chapter.short}</p>
        <a class="jump" href="#more-workflows">Jump to more workflows ↓</a>
      </div>

      {#if chapter.id === 'python'}
        <TermLookup />
      {/if}

      <section id="first-steps" aria-labelledby="first-steps-heading">
        <h2 id="first-steps-heading">Start here</h2>
        {#each firstSteps as recipe (recipe.title)}
          <div class="starter">
            <h3>{recipe.title}</h3>
            {@render recipeBody(recipe)}
          </div>
        {/each}
      </section>

      <h2 id="more-workflows">More workflows</h2>
      <p class="introduction">{chapter.intro}</p>
      <nav class="on-this-page" aria-label="More workflows">
        <ol>
          {#each chapter.examples as recipe, i}
            <li><a href={'#example-' + (i + 1)}>{recipe.title}</a></li>
          {/each}
        </ol>
      </nav>

      {#each chapter.examples as recipe, i}
        <section id={'example-' + (i + 1)} class="recipe">
          <h3>{recipe.title}</h3>
          {@render recipeBody(recipe)}
        </section>
      {/each}

      <section class="related">
        <h2>Further reference</h2>
        <div class="reference-links">
          {#each chapter.more as link}
            <a href={here(link.href)} rel={linkRelation(link.href)}>{link.label} <span aria-hidden="true">↗</span></a>
          {/each}
        </div>
      </section>

      <nav class="pager" aria-label="Next and previous chapters">
        {#if previous}
          <a href={here('/manual/' + previous.id + '/')}><small>← Previous</small><strong>{previous.title}</strong></a>
        {:else}
          <a href={here('/manual/')}><small>← Overview</small><strong>All manual chapters</strong></a>
        {/if}
        {#if next}
          <a href={here('/manual/' + next.id + '/')}><small>Next →</small><strong>{next.title}</strong></a>
        {:else}
          <a href={here('/manual/')}><small>Back to overview →</small><strong>All chapters</strong></a>
        {/if}
      </nav>
      <footer class="credit">Maintained through the <a href="https://www.w3.org/community/sstim/">SSTIM W3C Community Group</a>. With thanks to <a href="https://biosyncare.com">BioSynCare</a>. SSTIM is not a W3C Recommendation.</footer>
    </article>
  </div>
</main>

<style>
  .manual-page { max-width: 1380px; margin: 0 auto; padding: 1.4rem clamp(1rem, 3vw, 2.5rem) 6rem; color: var(--app-text); }
  .breadcrumbs { display: flex; justify-content: flex-start; align-items: center; flex-wrap: wrap; gap: .5rem; font-size: .82rem; margin-bottom: 1.5rem; color: var(--app-muted); }
  .breadcrumbs a, .recipe-links a, .reference-links a, .credit a { color: var(--app-accent); }
  .columns { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: clamp(1.5rem,4vw,4rem); align-items: start; }
  .sidebar { position: sticky; top: 5rem; border: 1px solid var(--app-border); padding: 1rem; border-radius: var(--app-radius); background: var(--app-surface); }
  .sidebar-title { margin: 0 0 .85rem; font-size: .76rem; font-weight: 800; text-transform: uppercase; letter-spacing: .11em; color: var(--app-muted); }
  .chapter-menu { display: none; }
  .chapter-links { display: grid; gap: .2rem; }
  .chapter-links a { display: block; margin: 0; padding: .55rem .5rem; font-size: .85rem; border-radius: 3px; color: var(--app-text); text-decoration: none; }
  .chapter-links a:hover, .chapter-links a[aria-current='page'] { background: var(--app-accent-soft); color: var(--app-accent); }
  .content { min-width: 0; max-width: 850px; padding: 0; background: transparent; box-shadow: none; }
  .chapter-header { padding-bottom: 1.2rem; margin-bottom: 1.4rem; border-bottom: 1px solid var(--app-border); }
  h1 { margin: .45rem 0 .55rem; font-size: clamp(2rem,4vw,3.25rem); letter-spacing: -.025em; line-height: 1.15; color: var(--app-text-strong); }
  .lead { font-size: 1.1rem; color: var(--app-muted); line-height: 1.5; margin: 0 0 1rem; }
  .jump { color: var(--app-accent); font-size: .85rem; }
  #first-steps, #more-workflows { scroll-margin-top: 5rem; }
  #more-workflows { margin-top: 2rem; }
  .introduction { margin: .85rem 0 1.35rem; line-height: 1.7; max-width: 74ch; }
  .starter { border-top: 1px solid var(--app-border-subtle); padding: 1rem 0 1.2rem; }
  .on-this-page { display: block; margin: 0 0 2.3rem; padding: 1.2rem 1.4rem; background: var(--app-surface); border: 1px solid var(--app-border); }
  .on-this-page ol { margin: 0; display: grid; gap: .35rem; padding-left: 1.4rem; font-size: .87rem; }
  .on-this-page li { display: list-item; list-style: decimal; padding: 0; }
  .on-this-page a { display: inline; margin: 0; padding: 0; color: var(--app-accent); }
  .recipe { padding: 2.2rem 0 2.5rem; border-top: 1px solid var(--app-border-subtle); scroll-margin-top: 5rem; }
  h2 { margin: .35rem 0 .7rem; color: var(--app-text-strong); font-size: 1.45rem; line-height: 1.32; }
  h3 { margin: .35rem 0 .65rem; color: var(--app-text-strong); font-size: 1.22rem; line-height: 1.35; }
  .goal { font-size: 1.02rem; margin: 0 0 1rem; line-height: 1.6; color: var(--app-text); }
  .steps { line-height: 1.75; font-size: .95rem; padding-left: 1.5rem; }
  .steps li { padding: .18rem 0 .18rem .2rem; }
  .steps li::marker { color: var(--app-accent); font-weight: 650; }
  .code-panel { border: 1px solid var(--app-border); margin-top: 1.15rem; background: var(--app-canvas); min-width: 0; }
  .code-label { border-bottom: 1px solid var(--app-border); padding: .45rem .85rem; font-size: .73rem; text-transform: uppercase; font-weight: 750; color: var(--app-accent); }
  pre { margin: 0; padding: 1.1rem; border: 0; background: transparent; overflow-x: auto; white-space: pre; font-size: .82rem; line-height: 1.62; }
  code { font-family: var(--app-font-mono); color: var(--app-text); background: none; }
  .prompt-panel { background: var(--app-surface); border-left: 3px solid var(--app-accent); margin-top: 1.15rem; padding: .9rem 1.2rem; }
  .prompt-label { margin: 0 0 .45rem; font-size: .76rem; color: var(--app-muted); font-weight: 750; letter-spacing: .06em; text-transform: uppercase; }
  blockquote { margin: 0; padding: 0; font-size: .97rem; line-height: 1.7; border: none; color: var(--app-text); }
  .caution { padding: .8rem .95rem; background: var(--app-surface-2); border-left: 2px solid var(--app-warn); font-size: .86rem; line-height: 1.65; }
  .recipe-links, .reference-links { display: flex; flex-wrap: wrap; gap: .8rem 1.5rem; margin-top: 1rem; }
  .recipe-links a, .reference-links a { font-size: .86rem; text-underline-offset: .2rem; }
  .related { padding: 1.6rem 0; border-top: 1px solid var(--app-border); }
  .pager { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; border-top: 1px solid var(--app-border); padding-top: 1.2rem; }
  .pager a { display: grid; gap: .3rem; padding: .85rem; border: 1px solid var(--app-border); color: var(--app-text); text-decoration: none; background: var(--app-surface); }
  .pager a:last-child { text-align: right; }
  .pager a:hover { border-color: var(--app-accent); }
  .pager small { color: var(--app-muted); font-size: .72rem; }
  .pager strong { font-size: .92rem; }
  .credit { border-top: 1px solid var(--app-border); padding-top: 1.25rem; margin-top: 2rem; font-size: .78rem; color: var(--app-muted); line-height: 1.7; }
  @media (max-width: 930px) {
    .columns { grid-template-columns: minmax(0,1fr); gap: 1.5rem; }
    .sidebar { display: none; }
    .chapter-menu { display: block; margin: 0; padding: .7rem .85rem; background: var(--app-surface); border: 1px solid var(--app-border); }
    .chapter-menu summary { margin: 0; color: var(--app-text); font-size: .85rem; }
    .chapter-menu[open] .chapter-links { margin-top: .55rem; }
  }
  @media (max-width: 580px) {
    .manual-page { padding: 1rem 1rem 5rem; }
    .pager { grid-template-columns: 1fr; }
    pre { font-size: .75rem; }
  }
</style>
