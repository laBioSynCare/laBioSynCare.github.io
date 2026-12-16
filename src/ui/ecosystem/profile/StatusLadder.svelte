<script>
  // The six things "represented in SSTIM" can mean, kept apart (ADR 0075).
  // A reader sees at a glance which are established and which are not.
  const { steps } = $props()

  const STATE_LABELS = {
    done: 'Yes',
    partial: 'In part',
    pending: 'Pending',
    none: 'Not yet',
  }
</script>

<ol class="ladder">
  {#each steps as step (step.id)}
    <li class="step {step.state}">
      <span class="state">{STATE_LABELS[step.state]}</span>
      <div>
        <strong>{step.title}</strong>
        <p>{step.text}</p>
      </div>
    </li>
  {/each}
</ol>

<style>
  .ladder {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .step {
    display: grid;
    grid-template-columns: 4.6rem minmax(0, 1fr);
    gap: 0.7rem;
    align-items: start;
    margin: 0;
    padding: 0.8rem 0.9rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    list-style: none;
  }
  .state {
    padding: 0.2rem 0.3rem;
    border-radius: var(--app-radius);
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-align: center;
    text-transform: uppercase;
  }
  .done .state { background: color-mix(in srgb, var(--app-ok) 16%, var(--app-surface)); color: color-mix(in srgb, var(--app-ok) 60%, var(--app-text-strong)); }
  .partial .state,
  .pending .state { background: color-mix(in srgb, var(--app-warn) 16%, var(--app-surface)); color: color-mix(in srgb, var(--app-warn) 75%, var(--app-text-strong)); }
  .none .state { background: var(--app-surface-2); color: var(--app-muted); }
  strong { color: var(--app-text-strong); font-size: 0.88rem; }
  p { margin: 0.2rem 0 0; font-size: 0.8rem; line-height: 1.5; }
</style>
