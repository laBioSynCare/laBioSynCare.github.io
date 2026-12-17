<script>
  // What AI assistants can and cannot answer about a product through SSTIM
  // today. Each answer is live, recorded, partial or planned, and says which
  // (showcaseQuestions.js). Nothing here imitates an assistant's reply.
  import { onMount } from 'svelte'
  import { explain } from '../../../../packages/sstim-js/src/terms.js'
  import { applicationAsset } from '../../../config/applicationUrls.js'
  import { SSTIM_V } from '../../../rdf/namespaces.js'
  import { ANSWER_KINDS, RECORDED, recordedCall, runWebAndMobile, showcaseQuestions } from '../showcaseQuestions.js'
  import CopyButton from './CopyButton.svelte'

  const { profile, catalogSize = null } = $props()

  const questions = $derived(showcaseQuestions(profile, { catalogSize }))
  let ready = $state(false)
  let results = $state({})

  onMount(() => { ready = true })

  // The static build generates the Concept Reference API beside the page; the
  // dev server has none, so it reads the public copy, as TermLookup does.
  function referenceOptions() {
    return import.meta.env.DEV ? { release: RECORDED.calls[0].response.release } : {
      release: RECORDED.calls[0].response.release,
      api: new URL(applicationAsset('/api/v1/'), window.location.origin).href,
    }
  }

  async function run(question) {
    results[question.id] = { busy: true }
    try {
      if (question.live === 'platforms') {
        results[question.id] = { platforms: await runWebAndMobile(profile.iri) }
      } else if (question.live === 'terms') {
        // Exact records, not a ranked search: the question names two techniques.
        const terms = await Promise.all([SSTIM_V('techBinauralBeats'), SSTIM_V('techIsochronicTones')]
          .map(term => explain(term.value, referenceOptions())))
        results[question.id] = { terms: terms.map(term => ({ ...term, release: term.version ?? term.release })) }
      }
    } catch (error) {
      results[question.id] = { error: error instanceof Error ? error.message : String(error) }
    }
  }
</script>

<ol class="questions">
  {#each questions as question (question.id)}
    {@const result = results[question.id]}
    <li class="question">
      <div class="question-head">
        <span class="kind {question.kind}" title={ANSWER_KINDS[question.kind].text}>{ANSWER_KINDS[question.kind].label}</span>
        <p class="prompt">{question.prompt}</p>
        {#if ready}<CopyButton text={question.prompt} label="Copy prompt" />{/if}
      </div>
      <p class="answer">{question.answer}</p>
      {#if question.caveat}<p class="caveat">{question.caveat}</p>{/if}
      {#if question.link}<p class="caveat"><a href={question.link.href}>{question.link.label}</a></p>{/if}

      {#if question.live}
        {#if ready}
          <button type="button" class="run" onclick={() => run(question)} disabled={result?.busy}>
            {result?.busy ? 'Running…' : result && !result.error ? 'Run again' : 'Run it now'}
          </button>
        {:else}
          <p class="caveat">Running it needs JavaScript; the recorded answer below does not.</p>
        {/if}
        <div class="live" aria-live="polite">
          {#if result?.error}
            <p class="error">The request did not complete: {result.error}</p>
          {:else if result?.platforms}
            <p class="trace">
              <span>GET <code>{result.platforms.requested}</code> as JSON-LD</span>
              <span>served from <code>{result.platforms.served}</code></span>
              <span>{result.platforms.records} records read</span>
            </p>
            <ul class="hits">
              {#each result.platforms.matches as match (match.iri)}
                <li><strong>{match.label}</strong> <span>{match.platforms.join(', ')}</span></li>
              {:else}
                <li>No recorded product is on both.</li>
              {/each}
            </ul>
          {:else if result?.terms}
            <ul class="hits">
              {#each result.terms as term (term.iri)}
                <li><strong>{term.label}</strong> <code>{term.curie}</code> <span class="definition">{term.definition}</span></li>
              {/each}
            </ul>
            <p class="trace"><span>Release {result.terms[0]?.release}, read from the Concept Reference API</span></p>
          {/if}
        </div>
      {/if}

      {#each question.recorded ?? [] as id (id)}
        {@const call = recordedCall(id)}
        {@const directory = call?.tool === 'sstim_search_directory'}
        {#if call && directory}
          <details class="recorded">
            <summary>
              Recorded call: <code>{call.tool}</code> with “{call.arguments.query}”, {call.response.totalMatches}
              {call.response.totalMatches === 1 ? 'entry' : 'entries'}
            </summary>
            <pre><code>{JSON.stringify({ name: call.tool, arguments: call.arguments }, null, 2)}</code></pre>
            <ul class="hits">
              {#each call.response.results as hit (hit.name)}
                <li>
                  <strong>{hit.name}</strong>{#if hit.kind} <span>{hit.kind}</span>{/if}
                  {#if hit.source}<a href={hit.source} rel="external">source</a>{/if}
                  {#if hit.record}<a href={hit.record.profile} rel="external">SSTIM record</a>{/if}
                </li>
              {:else}
                <li>No entry matched.</li>
              {/each}
            </ul>
            {#if call.response.notice?.[1]}<p class="caveat">{call.response.notice[1]}</p>{/if}
            <p class="trace"><span>{RECORDED.server.name} {RECORDED.server.version}, {RECORDED.endpoint}, {RECORDED.recorded}, matched {call.response.matched}, listing checked {call.response.listingChecked}</span></p>
          </details>
        {:else if call}
          <details class="recorded">
            <summary>
              Recorded call: <code>{call.tool}</code> with “{call.arguments.query}”, {call.response.totalMatches}
              {call.response.totalMatches === 1 ? 'match' : 'matches'}
            </summary>
            <pre><code>{JSON.stringify({ name: call.tool, arguments: call.arguments }, null, 2)}</code></pre>
            {#if call.response.results.length}
              <ul class="hits">
                {#each call.response.results as hit (hit.curie)}
                  <li><strong>{hit.label}</strong> <code>{hit.curie}</code> {#if hit.definition}<span class="definition">{hit.definition}</span>{/if}</li>
                {/each}
              </ul>
            {:else}
              <p class="caveat">No results: SSTIM Reference searches released vocabulary terms, and products are not terms.</p>
            {/if}
            <p class="trace"><span>{RECORDED.server.name} {RECORDED.server.version}, {RECORDED.endpoint}, {RECORDED.recorded}, release {call.response.release}</span></p>
          </details>
        {/if}
      {/each}
    </li>
  {/each}
</ol>

<style>
  .questions { display: grid; gap: 0.7rem; margin: 0; padding: 0; list-style: none; }
  .question {
    margin: 0;
    padding: 0.95rem 1rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: calc(var(--app-radius) * 1.5);
    background: var(--app-surface);
    list-style: none;
  }
  .question-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.5rem 0.7rem; }
  .prompt { flex: 1 1 22rem; margin: 0; color: var(--app-text-strong); font-size: 0.98rem; font-weight: 700; line-height: 1.4; }
  .kind {
    flex-shrink: 0;
    padding: 0.12rem 0.45rem;
    border-radius: 999px;
    font-size: 0.64rem;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .kind.live { background: color-mix(in srgb, var(--app-ok) 16%, var(--app-surface)); color: color-mix(in srgb, var(--app-ok) 60%, var(--app-text-strong)); }
  .kind.recorded { background: color-mix(in srgb, var(--app-accent) 14%, var(--app-surface)); color: color-mix(in srgb, var(--app-accent) 70%, var(--app-text-strong)); }
  .kind.partial { background: color-mix(in srgb, var(--app-warn) 16%, var(--app-surface)); color: color-mix(in srgb, var(--app-warn) 75%, var(--app-text-strong)); }
  .kind.planned { background: var(--app-surface-2); color: var(--app-muted); }
  .answer { margin: 0.5rem 0 0; font-size: 0.86rem; line-height: 1.55; }
  .caveat { margin: 0.35rem 0 0; color: var(--app-muted); font-size: 0.78rem; line-height: 1.5; }
  .run {
    width: auto;
    margin: 0.6rem 0 0;
    padding: 0.35rem 0.8rem;
    font-size: 0.8rem;
    font-weight: 700;
  }
  .live:empty { display: none; }
  .trace { display: flex; flex-wrap: wrap; gap: 0.2rem 0.9rem; margin: 0.5rem 0 0; color: var(--app-muted); font-size: 0.72rem; }
  .trace code { overflow-wrap: anywhere; }
  .hits { display: grid; gap: 0.35rem; margin: 0.5rem 0 0; padding: 0; list-style: none; font-size: 0.82rem; line-height: 1.45; }
  .hits li { margin: 0; list-style: none; }
  .hits code { color: var(--app-muted); font-size: 0.7rem; background: none; padding: 0; }
  .definition { display: block; color: var(--app-text); }
  .error { margin: 0.5rem 0 0; color: var(--app-danger, var(--app-warn)); font-size: 0.82rem; }
  .recorded { margin-top: 0.6rem; font-size: 0.82rem; }
  .recorded summary { cursor: pointer; color: var(--app-text-strong); font-weight: 650; }
  .recorded pre { margin: 0.5rem 0 0; padding: 0.6rem 0.8rem; font-size: 0.72rem; }
</style>
