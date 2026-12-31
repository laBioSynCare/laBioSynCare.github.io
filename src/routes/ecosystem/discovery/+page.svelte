<script>
  import { applicationRoute } from '../../../config/applicationUrls.js'
  import { choices, examples, guide, lookup, query, snapshot, tagged } from '../../../ui/discovery/lookup.js'
  import ToneDiagram from '../../../ui/discovery/ToneDiagram.svelte'
  import PageMeta from '../../../ui/seo/PageMeta.svelte'

  const timerSource = 'https://github.com/ttm/Progressive-Pomodoro/blob/43a7b12b0adb8f219791c3c52079be22d7addef3/index.html#L99-L120'
  const guideSource = 'https://github.com/ttm/Progressive-Pomodoro/blob/43a7b12b0adb8f219791c3c52079be22d7addef3/binaural-beats.html#L26-L37'
  const catalogSource = 'https://github.com/audiojs/web-audio-api/blob/087db653e48f2b632a58237cd39fd8dca8262fea/examples/catalog.js#L94-L114'
  const catalog = [...tagged, ...examples.filter(item => !item.topic)]
  const notes = [
    'The proposed topic for the guide matches the identifier on the published headphone example.',
    'The guide still says “binaural beats”. Changing just its identifier points to a different example.',
    'The title and text stay the same. Without a topic identifier, the query has nothing to match.',
  ]
  let selected = $state(0)
  let matches = $state.raw(null)
  let failed = $state(false)
  const choice = $derived(choices[selected])

  $effect(() => {
    // A previous query can finish after the visitor changes the selection.
    let active = true
    matches = null
    failed = false
    lookup(choice).then(rows => {
      if (active) matches = rows
    }).catch(() => {
      if (active) failed = true
    })
    return () => { active = false }
  })
</script>

<PageMeta
  title="Match a guide to a Web Audio example | SSTIM Workbench"
  description="Change one SSTIM identifier to see how software finds a matching audio example across two projects. Inspect the records and the SPARQL query."
/>

<main class="discovery">
  <header>
    <p class="eyebrow"><a href={applicationRoute('/ecosystem/')}>Ecosystem</a> / Interactive demo</p>
    <h1>Which audio example matches this guide?</h1>
    <p class="intro">
      Progressive Pomodoro has a guide to binaural beats. A developer wants a Web Audio example
      of the same technique. See how a shared SSTIM identifier connects the two projects.
    </p>
  </header>

  <section class="experiment" aria-label="Match by topic">
    <div class="input">
      <p class="eyebrow">01 &nbsp; Progressive Pomodoro</p>
      <h2><a href={guide} target="_blank" rel="noreferrer">Binaural Beats for Focus ↗</a></h2>
      <fieldset>
        <legend>Change the guide’s topic</legend>
        {#each choices as item, i}
          <label class:chosen={selected === i}>
            <input type="radio" name="topic" value={i} bind:group={selected} />
            {item.label}
            {#if i === 0}<small>Proposed</small>{/if}
          </label>
        {/each}
      </fieldset>
      <p class="note">{notes[selected]}</p>
    </div>

    <div class="output" aria-live="polite" aria-atomic="true">
      <p class="eyebrow">02 &nbsp; audiojs/web-audio-api</p>
      {#if failed}
        <h2>Query unavailable</h2>
        <p>Reload the page to retry, or inspect the query and data below.</p>
      {:else if matches === null}
        <h2>Checking {examples.length} examples…</h2>
        <noscript>Enable JavaScript to run the query, or download the records and query below.</noscript>
      {:else if !matches.length}
        <h2>No matching example</h2>
        <p>The query found no shared identifier. It never searches for the words “binaural beats” in the guide.</p>
        <button onclick={() => selected = 0}>Restore the proposed identifier</button>
      {:else}
        {#each matches as match}
          {@const mixed = match.topic === choices[1].topic.value}
          <h2>{match.name} <small>1 match</small></h2>
          <div class="diagram"><ToneDiagram {mixed} /></div>
          <p>{mixed
            ? 'The example mixes both tones into one signal. The beat is in the combined waveform.'
            : 'The example sends tone A to the left ear and tone B to the right. Headphones keep the tones separate.'}</p>
          <a class="open" href={match.url} target="_blank" rel="noreferrer">Open the example ↗</a>
        {/each}
      {/if}
    </div>

    <div class="identifier">
      <strong>{selected === 0 ? 'Proposed identifier' : 'Simulated change'}</strong>
      {#if choice.topic}<a href={choice.topic.value} target="_blank" rel="noreferrer">{choice.topic.value}</a>
      {:else}<span>Guide has no topic identifier</span>{/if}
    </div>
  </section>

  <p class="coverage">
    <strong>{tagged.length} of {examples.length} examples have a topic identifier.</strong>
    The other {examples.length - tagged.length} cannot match this query. The audiojs project published both identifiers.
    The timer’s metadata was still a proposal on 31 December 2026.
  </p>

  <details>
    <summary>How the query works</summary>
    <p>
      The timer links to its help article. The article names the timer and a topic.
      The query looks for code with that same <code>?topic</code>. There’s no example title
      or technique name in the query.
    </p>
    <pre><code>{query.trim()}</code></pre>
    <p>
      This runs locally in your browser. A catalog or an AI tool can use the same lookup
      and cite the records behind a match. The result depends on accurate tagging.
      No AI model ranks these examples.
    </p>
    <div class="links">
      <a href={'data:application/sparql-query;charset=utf-8,' + encodeURIComponent(query)} download="match.rq">Download SPARQL</a>
      <a href={'data:text/turtle;charset=utf-8,' + encodeURIComponent(snapshot)} download="records.ttl">Download records (Turtle)</a>
    </div>
  </details>

  <details>
    <summary>Inspect all {examples.length} Web Audio examples</summary>
    <p>Only the guide’s topic changes. The example records below stay fixed.</p>
    <ul class="examples">
      {#each catalog as item}
        <li class:hit={matches?.includes(item)}>
          <a href={item.url} target="_blank" rel="noreferrer">{item.name} ↗</a>
          <span>{matches?.includes(item) ? 'Match · ' : ''}{item.topic?.split('#')[1] ?? 'Untagged'}</span>
        </li>
      {/each}
    </ul>
  </details>

  <details>
    <summary>Sources and scope</summary>
    <p>
      The 31 December 2026 snapshot contains the URLs, names and relationships needed for this lookup.
      SSTIM’s maintainer proposed the JSON-LD changes in both projects. The two alternate settings
      change only a local copy. The downloads always contain the original query and records.
    </p>
    <ul>
      <li><a href={timerSource}>Timer</a> and <a href={guideSource}>guide metadata</a> proposed in <a href="https://github.com/Effectforward/Progressive-Pomodoro/pull/1">Progressive Pomodoro #1</a></li>
      <li><a href={catalogSource}>Example metadata</a> merged in <a href="https://github.com/audiojs/web-audio-api/pull/106">audiojs/web-audio-api #106</a></li>
    </ul>
    <p>These links document a technical experiment. They imply no affiliation or endorsement.</p>
  </details>
</main>

<style>
  .discovery {
    width: min(1050px, 100%); margin: 0 auto; padding: 1.65rem 1.1rem 4rem;
    color: var(--app-text); font-size: .9rem; line-height: 1.55;
  }
  p, li { font-size: inherit; margin: 0; }
  .eyebrow {
    color: var(--app-accent); font: 700 .7rem/1.5 var(--app-font-mono);
    letter-spacing: .09em; text-transform: uppercase; margin-bottom: .55rem;
  }
  h1, h2 { color: var(--app-text-strong); line-height: 1.12; letter-spacing: -.04em; }
  h1 { font-size: clamp(1.7rem, 3.8vw, 2.45rem); margin: 0 0 .7rem; }
  h2 { margin: 0 0 1rem; font-size: 1.28rem; display: flex; align-items: center; gap: .55rem; flex-wrap: wrap; }
  h2 a { color: inherit; text-decoration-thickness: 1px; text-underline-offset: .22em; }
  h2 small { color: var(--app-ok); font: 650 .77rem var(--app-font-ui); letter-spacing: normal; }
  .intro { max-width: 77ch; font-size: .98rem; }
  .experiment {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    background: var(--app-canvas); border: 1px solid var(--app-border);
    border-radius: .5rem; overflow: hidden; margin: 1.4rem 0 .85rem;
  }
  .input, .output { padding: clamp(1rem, 2.8vw, 1.65rem); }
  .output { border-left: 1px solid var(--app-border); background: var(--app-surface); }
  fieldset { margin: 0 0 .7rem; padding: 0; }
  legend { color: var(--app-text); font-size: .82rem; font-weight: 650; margin-bottom: .4rem; }
  .input fieldset label {
    display: flex; width: 100%; align-items: center; gap: .55rem; margin: 0 0 .35rem;
    border: 1px solid var(--app-border); border-radius: .25rem; padding: .55rem .65rem;
    font-size: .84rem; font-weight: 600; cursor: pointer; color: var(--app-text);
  }
  .input fieldset label.chosen { background: var(--app-accent-soft); border-color: var(--app-accent); }
  .input fieldset label:hover { border-color: var(--app-accent); }
  label:focus-within { outline: 2px solid var(--app-accent); outline-offset: 2px; }
  label input[type="radio"] { flex: none; margin: 0; }
  .input label small { width: auto; font-size: .68rem; font-weight: 500; margin: 0 0 0 auto; color: var(--app-text); }
  .note, .coverage { color: var(--app-muted); font-size: .8rem; }
  .coverage { margin: 0 0 1.3rem; }
  .coverage strong { color: var(--app-text-strong); }
  .diagram {
    padding: .35rem; margin-bottom: .9rem;
    background: radial-gradient(var(--app-border-subtle) .7px, transparent .9px) 0 0 / 11px 11px;
  }
  .open, button {
    display: inline-block; padding: .6rem .9rem; margin: .9rem 0 0; border-radius: .25rem;
    background: var(--app-accent); color: var(--app-on-accent); font-size: .83rem;
    text-decoration: none; font-weight: 650;
  }
  .open:hover { text-decoration: underline; }
  .identifier {
    grid-column: 1/-1; display: flex; gap: .4rem 1rem; flex-wrap: wrap; padding: .75rem 1.4rem;
    background: var(--app-surface-2); border-top: 1px solid var(--app-border); font-size: .78rem;
  }
  .identifier a { font-family: var(--app-font-mono); overflow-wrap: anywhere; }
  details {
    border-top: 1px solid var(--app-border); margin: 0; padding: .95rem 0;
    --pico-font-size: .87rem;
  }
  summary { font-size: .92rem; color: var(--app-text-strong); font-weight: 650; }
  pre, ul, .links { margin: .9rem 0; }
  pre { background: var(--app-surface-2); white-space: pre-wrap; overflow-wrap: anywhere; }
  pre code { color: var(--app-text); font-size: .74rem; }
  .links, .examples li { display: flex; flex-wrap: wrap; gap: .4rem 1rem; }
  .examples { padding: 0; }
  .examples li { justify-content: space-between; padding: .55rem; border-bottom: 1px solid var(--app-border-subtle); }
  .examples span { font-size: .8rem; color: var(--app-muted); }
  .hit { background: var(--app-accent-soft); font-weight: 650; }
  .hit span { color: var(--app-text); }
  @media (max-width: 760px) {
    .discovery { padding: 1.15rem .85rem 3rem; }
    .experiment { grid-template-columns: minmax(0, 1fr); margin-top: 1rem; }
    .output { border: 0; border-top: 1px solid var(--app-border); }
    .identifier { padding: .8rem 1rem; }
    .input, .output { padding: .9rem; }
    h2 { font-size: 1.17rem; margin-bottom: .65rem; }
    label { min-height: 44px; }
    .eyebrow { font-size: .66rem; }
  }
  @media (max-width: 360px) {
    .input label small { display: none; }
  }
</style>
