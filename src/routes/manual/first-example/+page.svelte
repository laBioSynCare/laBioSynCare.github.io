<script>
  import { applicationRoute } from '../../../config/applicationUrls.js'

  let { data } = $props()
  let selected = $state(0)
  let result = $derived(data.results[selected])
  let example = $derived(data.documents[result.document])
</script>

<svelte:head>
  <title>Try a sensory stimulus description | SSTIM Manual</title>
  <meta name="description" content="Read a sensory stimulus in plain language and Turtle, then compare real SHACL and vocabulary checks for SSTIM Core and Core Plus." />
</svelte:head>

<main class="walkthrough">
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href={applicationRoute('/')}>SSTIM</a><span aria-hidden="true">/</span>
    <a href={applicationRoute('/manual/')}>Manual</a><span aria-hidden="true">/</span>
    <span aria-current="page">Try an example</span>
  </nav>

  <header>
    <h1>Describe a stimulus someone else can compare</h1>
    <p>Two studies might both say “10 Hz stimulation.” Did they use sound, light, or both? How strong was each? Walk through one SSTIM file to see how those details travel with the description.</p>
  </header>

  <section class="example" aria-labelledby="description-heading">
    <h2 id="description-heading">What the example describes</h2>
    <dl class="facts">
      <div><dt>Shared signal</dt><dd>A change repeated 10 times a second</dd></div>
      <div><dt>Sound</dt><dd>A 200 Hz tone whose level varies with the signal</dd></div>
      <div><dt>Light</dt><dd>A screen whose brightness varies with the same signal</dd></div>
    </dl>
    <p>The two channels point to one signal in the file. The 10 Hz rate applies to both channels and the 200 Hz carrier belongs to the sound channel. Measuring their timing at the listener would answer a separate question about delivery.</p>
  </section>

  <section class="example" aria-labelledby="check-heading">
    <h2 id="check-heading">What changes when you add levels?</h2>
    <p>A <strong>profile</strong> defines the terms and data rules a file can use. Core covers the shared signal and channels. The second file adds sound pressure and luminance, which belong to Core Plus.</p>

    <fieldset>
      <legend>Compare checked examples</legend>
      {#each data.results as choice, i}
        <label><input type="radio" name="example" value={i} bind:group={selected} />
          {data.documents[choice.document].title} against {choice.profile}
        </label>
      {/each}
    </fieldset>

    <div class="result" aria-live="polite">
      <p class="outcome" class:passed={result.report.ok}>
        <strong>{result.report.ok ? 'Fits' : 'Outside'} {result.profile}</strong>
        <span>SSTIM {data.release}</span>
      </p>
      {#if result.document === 1}
        <p>This file adds 60 dB SPL for sound pressure and 100 cd/m² for luminance.</p>
      {/if}
      {#if result.report.ok}
        <p>The example passes the shape checks, its terms belong to {result.profile}, and the example identifiers use their own namespace.</p>
      {:else}
        <p>The shape checks pass, but two terms for the calibrated levels are outside Core. Choose Core Plus to check the second file against the profile that defines those terms.</p>
        <ul class="terms">
          {#each result.report.undefined as term}
            <li><a href={term}>{term.split('#').at(-1)}</a></li>
          {/each}
        </ul>
      {/if}
    </div>

    <details>
      <summary>Read the Turtle file</summary>
      <pre><code>{example.turtle}</code></pre>
      <a href={example.source}>View the pinned source file</a>
    </details>
    <p class="test-note">These results were calculated when the site was built using the JavaScript client and the frozen SSTIM {data.release} profiles. They report the description’s structure and vocabulary. The example records no measurement or outcome from a real session.</p>
  </section>

  <section class="next" aria-labelledby="next-heading">
    <h2 id="next-heading">Take the next step</h2>
    <ul>
      <li><a href={applicationRoute('/manual/python/#term-lookup')}>Find a term and count its links in your browser</a></li>
      <li><a href={applicationRoute('/protocols/')}>Compare methods from published studies</a></li>
      <li><a href={applicationRoute('/manual/python/')}>Run a validation check in Python</a></li>
      <li><a href={applicationRoute('/manual/javascript/')}>Run a validation check in JavaScript</a></li>
      <li><a href={applicationRoute('/manual/ontology/')}>Reuse released identifiers and profiles</a></li>
    </ul>
  </section>
</main>

<style>
  .walkthrough { max-width: 930px; margin: 0 auto; padding: 1.4rem clamp(1rem, 4vw, 2.5rem) 6rem; color: var(--app-text); }
  .breadcrumbs { justify-content: flex-start; flex-wrap: wrap; gap: .55rem; margin-bottom: 1.8rem; font-size: .82rem; color: var(--app-muted); }
  .breadcrumbs a, .terms a, details a, .next a { color: var(--app-accent); }
  h1 { font-size: clamp(2.2rem, 5vw, 3.65rem); line-height: 1.1; max-width: 22ch; margin: 0 0 .9rem; letter-spacing: -.03em; }
  header p { max-width: 68ch; font-size: 1.06rem; line-height: 1.7; }
  .example, .next { border-top: 1px solid var(--app-border); margin-top: 1.7rem; padding-top: 1.35rem; }
  h2 { font-size: 1.4rem; margin: 0 0 .7rem; }
  p, .next li { line-height: 1.65; }
  .facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .65rem; margin: 1rem 0; }
  .facts div { border: 1px solid var(--app-border); background: var(--app-surface); padding: .8rem 1rem; }
  dt, legend { font-weight: 720; }
  dd { margin: .25rem 0 0; }
  fieldset { display: grid; gap: .15rem; margin: 1.1rem 0 .8rem; }
  fieldset label { display: flex; align-items: baseline; gap: .55rem; margin: 0; padding: .35rem 0; }
  input[type='radio'] { flex-shrink: 0; margin: 0; }
  .result { border: 1px solid var(--app-border); padding: .85rem 1rem; background: var(--app-surface); }
  .result p:last-child, .terms { margin-bottom: 0; }
  .outcome { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: .45rem; margin: 0 0 .45rem; }
  .outcome strong { color: var(--app-warn); }
  .outcome.passed strong { color: var(--app-ok); }
  .outcome span, .test-note { color: var(--app-muted); font-size: .82rem; }
  .terms { overflow-wrap: anywhere; }
  details { margin: 1rem 0; }
  pre { font-size: .86rem; overflow-x: auto; }
  @media (max-width: 620px) { .facts { grid-template-columns: 1fr; } }
</style>
