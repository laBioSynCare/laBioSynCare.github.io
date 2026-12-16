<script>
  // Copies a string. Rendered only after hydration by its callers' choice of
  // `visible`, because a button that cannot work without JavaScript should not
  // be in the prerendered page.
  const { text, label = 'Copy', copiedLabel = 'Copied' } = $props()

  let copied = $state(false)
  let failed = $state(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      copied = true
      failed = false
    } catch {
      failed = true
    }
  }
</script>

<button type="button" class="copy" onclick={copy} aria-live="polite">
  {failed ? 'Select and copy' : copied ? copiedLabel : label}
</button>

<style>
  .copy {
    width: auto;
    margin: 0;
    padding: 0.2rem 0.55rem;
    border: 1px solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    color: var(--app-text-strong);
    font-size: 0.72rem;
    font-weight: 650;
    line-height: 1.4;
    cursor: pointer;
  }
  .copy:hover { border-color: var(--app-accent); }
</style>
