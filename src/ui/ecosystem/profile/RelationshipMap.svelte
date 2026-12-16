<script>
  // A compact map of one product's links into SSTIM: what the record states on
  // the left, what the product documents (mapped to SSTIM terms) on the right.
  // Only recorded or quoted links appear; nothing is inferred. Each node opens
  // in the full knowledge graph. Narrow screens get the same content as lists.
  import { relationshipGraph } from '../profileModel.js'

  const { profile } = $props()

  const graph = $derived(relationshipGraph(profile))
  const centre = $derived(graph.nodes[0])
  const left = $derived(graph.nodes.slice(1).filter(node => node.basis === 'record'))
  const right = $derived(graph.nodes.slice(1).filter(node => node.basis === 'reported'))
  const relationOf = (id) => graph.edges.find(edge => edge.to === id)?.relation ?? ''

  const WIDTH = 820
  const ROW = 34
  const NODE_W = 230
  const NODE_H = 26
  const TOP = 40
  const height = $derived(TOP + Math.max(left.length, right.length, 3) * ROW + 16)
  const y = (index, count) => TOP + (Math.max(left.length, right.length, 3) - count) * ROW / 2 + index * ROW
  const centreY = $derived(height / 2 + 6)

  const GROUP_LABELS = {
    organization: 'Organization',
    framework: 'Framework',
    platform: 'Platform',
    product: 'Product',
    modality: 'Sense',
    technique: 'SSTIM technique',
    'framework-technique': 'Framework technique',
  }
</script>

<figure class="map">
  <svg viewBox="0 0 {WIDTH} {height}" role="img" aria-labelledby="map-title-{profile.path}">
    <title id="map-title-{profile.path}">How {profile.label} connects to SSTIM: {graph.edges.length} links</title>
    <text class="column-label" x="20" y="20">Recorded by SSTIM</text>
    <text class="column-label" x={WIDTH - 20} y="20" text-anchor="end">Documented by the product, mapped to SSTIM</text>

    {#each left as node, index (node.id)}
      <path class="edge record" d="M {20 + NODE_W} {y(index, left.length) + NODE_H / 2} C {WIDTH / 2 - 90} {y(index, left.length) + NODE_H / 2}, {WIDTH / 2 - 120} {centreY}, {WIDTH / 2 - 80} {centreY}">
        <title>{relationOf(node.id)}</title>
      </path>
    {/each}
    {#each right as node, index (node.id)}
      <path class="edge reported" d="M {WIDTH / 2 + 80} {centreY} C {WIDTH / 2 + 120} {centreY}, {WIDTH / 2 + 90} {y(index, right.length) + NODE_H / 2}, {WIDTH - 20 - NODE_W} {y(index, right.length) + NODE_H / 2}">
        <title>{relationOf(node.id)}</title>
      </path>
    {/each}

    <a href={centre.href} rel="external">
      <rect class="node centre" x={WIDTH / 2 - 80} y={centreY - 22} width="160" height="44" rx="8" />
      <text class="centre-label" x={WIDTH / 2} y={centreY + 5} text-anchor="middle">{centre.label}</text>
    </a>

    {#each left as node, index (node.id)}
      {@const top = y(index, left.length)}
      {#if node.href}
        <a href={node.href} rel="external">
          <rect class="node record {node.group}" x="20" y={top} width={NODE_W} height={NODE_H} rx="5" />
          <text x="30" y={top + 17}>{node.label}<tspan class="group" dx="6">{GROUP_LABELS[node.group]}</tspan></text>
        </a>
      {:else}
        <rect class="node record {node.group}" x="20" y={top} width={NODE_W} height={NODE_H} rx="5" />
        <text x="30" y={top + 17}>{node.label}<tspan class="group" dx="6">{GROUP_LABELS[node.group]}</tspan></text>
      {/if}
    {/each}
    {#each right as node, index (node.id)}
      {@const top = y(index, right.length)}
      <a href={node.href} rel="external">
        <rect class="node reported {node.group}" x={WIDTH - 20 - NODE_W} y={top} width={NODE_W} height={NODE_H} rx="5" />
        <text x={WIDTH - 20 - NODE_W + 10} y={top + 17}>{node.label}<tspan class="group" dx="6">{GROUP_LABELS[node.group]}</tspan></text>
      </a>
    {/each}
  </svg>

  <div class="lists">
    <div>
      <h4>Recorded by SSTIM</h4>
      <ul>
        {#each left as node (node.id)}
          <li>{#if node.href}<a href={node.href} rel="external">{node.label}</a>{:else}{node.label}{/if} <span>{relationOf(node.id)}</span></li>
        {/each}
      </ul>
    </div>
    <div>
      <h4>Documented by the product, mapped to SSTIM</h4>
      <ul>
        {#each right as node (node.id)}
          <li><a href={node.href} rel="external">{node.label}</a> <span>{relationOf(node.id)}</span></li>
        {/each}
      </ul>
    </div>
  </div>

  <figcaption>
    Solid links come from SSTIM’s record of {profile.label}; dashed links are the product’s own documentation,
    mapped to SSTIM terms by a curator. Every node opens in the
    <a href={profile.links.graph} rel="external">knowledge graph</a>, where it connects to the rest of SSTIM.
  </figcaption>
</figure>

<style>
  .map { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .column-label { fill: var(--app-muted); font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  .edge { fill: none; stroke-width: 1.4; }
  .edge.record { stroke: color-mix(in srgb, var(--app-ok) 70%, var(--app-border)); }
  .edge.reported { stroke: color-mix(in srgb, var(--app-warn) 70%, var(--app-border)); stroke-dasharray: 4 3; }
  .node { stroke-width: 1; }
  .node.record { fill: color-mix(in srgb, var(--app-ok) 9%, var(--app-surface)); stroke: color-mix(in srgb, var(--app-ok) 55%, var(--app-border)); }
  .node.reported { fill: color-mix(in srgb, var(--app-warn) 9%, var(--app-surface)); stroke: color-mix(in srgb, var(--app-warn) 55%, var(--app-border)); stroke-dasharray: 4 3; }
  .node.centre { fill: var(--app-accent); stroke: var(--app-accent); }
  text { fill: var(--app-text-strong); font-size: 12.5px; font-weight: 600; }
  .centre-label { fill: var(--app-on-accent); font-size: 15px; font-weight: 800; }
  .group { fill: var(--app-muted); font-size: 10px; font-weight: 500; }
  a:hover rect, a:focus rect { stroke: var(--app-accent); stroke-width: 2; }
  a:focus { outline: none; }
  a:focus-visible rect { stroke: var(--app-accent); stroke-width: 3; }

  .lists { display: none; }
  .lists h4 { margin: 0.6rem 0 0.3rem; color: var(--app-text-strong); font-size: 0.82rem; }
  .lists ul { margin: 0; padding-left: 1.1rem; font-size: 0.84rem; line-height: 1.6; }
  .lists span { color: var(--app-muted); font-size: 0.74rem; }
  figcaption { margin-top: 0.6rem; color: var(--app-muted); font-size: 0.78rem; line-height: 1.5; }

  @media (max-width: 640px) {
    svg { display: none; }
    .lists { display: block; }
  }
</style>
