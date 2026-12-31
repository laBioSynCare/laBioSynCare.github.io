<script>
  const { mixed } = $props()

  // Schematic waveforms only. At the mixer, plot the sum of the two inputs.
  function wave(x, y, length, cycles, second = 0) {
    return Array.from({ length: length + 1 }, (_, i) => {
      const t = 2 * Math.PI * i / length
      const value = Math.sin(t * cycles) + Math.sin(t * second)
      return `${i ? 'L' : 'M'}${x + i} ${(y - 12 * value).toFixed(2)}`
    }).join(' ')
  }
</script>

<svg viewBox="0 0 360 100" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <g class="first">
      <path d={wave(33, 25, mixed ? 106 : 280, mixed ? 4 : 9)} />
      {#if mixed}<path d="M139 25 C157 25 147 50 163 50" />{/if}
    </g>
    <g class="second">
      <path d={wave(33, 75, mixed ? 106 : 280, mixed ? 5 : 10)} />
      {#if mixed}<path d="M139 75 C157 75 147 50 163 50" />{/if}
    </g>
    {#if mixed}
      <circle cx="175" cy="50" r="12" />
      <path d="M170 50h10m-5 -5v10M187 50h9" />
      <path d={wave(196, 50, 106, 4, 5)} />
    {/if}
  </g>
  <g text-anchor="middle" dominant-baseline="central">
    <text x="15" y="25">A</text>
    <text x="15" y="75">B</text>
    {#if mixed}
      <text x="330" y="50">A+B</text>
    {:else}
      <text x="337" y="25">L</text>
      <text x="337" y="75">R</text>
    {/if}
  </g>
</svg>

<style>
  svg { width: 100%; max-height: 120px; display: block; color: var(--app-text-strong); }
  .first { color: var(--app-accent); }
  .second { color: var(--app-proposal); }
  text { font: bold 13px var(--app-font-mono); fill: currentColor; }
</style>
