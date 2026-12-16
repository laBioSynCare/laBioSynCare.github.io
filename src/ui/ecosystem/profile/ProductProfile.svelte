<script>
  // A product profile, from the canonical object profileModel.buildProfile
  // returns. Two visual layers, always labelled: what SSTIM records, and what
  // the product's owner publishes (quoted, sourced, dated).
  //
  // `compact` is the card the showcase opens with; the full layout is the
  // profile page. Both are prerendered, so everything here is readable with
  // no JavaScript.

  import { profileRoute } from '../profileModel.js'

  const { profile, compact = false, headingLevel = 2 } = $props()
  // Section headings sit one level below the name, wherever the card is placed.
  const subHeading = $derived(`h${Math.min(headingLevel + 1, 6)}`)

  const reported = $derived(profile.reported)
  // The showcase shows the compact card and the full profile on one page.
  const headingId = $derived(`profile-${compact ? 'card-' : ''}${profile.path.replaceAll('/', '-')}`)
  const summary = $derived(reported?.summary?.quote ?? profile.description)
  const mappedCount = $derived(reported?.techniques.filter(item => item.term).length ?? 0)
</script>

<article class="profile" class:compact aria-labelledby={headingId}>
  <header class="profile-head">
    <div class="identity">
      <span class="monogram" aria-hidden="true">{profile.label.slice(0, 1)}</span>
      <div>
        <p class="kind">{profile.kind}{profile.organization?.name ? ` · ${profile.organization.name}` : ''}</p>
        <svelte:element this={`h${headingLevel}`} id={headingId} class="name">{profile.label}</svelte:element>
      </div>
    </div>
    <p class="summary">
      {#if reported?.summary}
        <q>{summary}</q> <span class="attribution">as the product describes itself</span>
      {:else}
        {summary}
      {/if}
    </p>
    <div class="links">
      {#if profile.website}<a href={profile.website} rel="external">Website</a>{/if}
      {#each profile.stores as store (store.url)}
        <a href={store.url} rel="external">{store.label}</a>
      {/each}
      {#if compact}<a class="strong" href={profile.links.page}>Full profile</a>{/if}
    </div>
  </header>

  <dl class="facts">
    {#if profile.platforms.length}
      <div>
        <dt>Platforms <span class="basis record">SSTIM record</span></dt>
        <dd>{profile.platforms.join(', ')}</dd>
      </div>
    {/if}
    {#if reported?.modalities.length}
      <div>
        <dt>Senses <span class="basis reported">Reported</span></dt>
        <dd>
          {#each reported.modalities as item, index (item.label)}
            {index ? ', ' : ''}<a href={item.term.graph} rel="external" title={item.term.curie}>{item.label}</a>
          {/each}
        </dd>
      </div>
    {/if}
    {#if reported?.uses}
      <div>
        <dt>Used for <span class="basis reported">Reported</span></dt>
        <dd>{reported.uses.items.join(', ')}</dd>
      </div>
    {/if}
    <div>
      <dt>Identifier</dt>
      <dd class="iri"><a href={profile.iri}>{profile.iri.replace('https://', '')}</a></dd>
    </div>
  </dl>

  {#if reported}
    <section class="block">
      <svelte:element this={subHeading} class="sub">Techniques it documents <span class="basis reported">Reported</span></svelte:element>
      {#if compact}
        <ul class="chips">
          {#each reported.techniques as item (item.label)}
            <li class:unmapped={!item.term}>
              {item.label}{#if item.term}<span class="chip-term">{item.term.curie}</span>{/if}
            </li>
          {/each}
        </ul>
        <p class="footnote">{mappedCount} of {reported.techniques.length} map to SSTIM or framework terms. Quoted from the owner’s documentation, checked {reported.checked}.</p>
      {:else}
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">In the product’s words</th>
                <th scope="col">SSTIM term</th>
                <th scope="col">Match</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {#each reported.techniques as item (item.label)}
                <tr>
                  <th scope="row">{item.label}</th>
                  <td>
                    {#if item.term}
                      <a href={item.term.graph} rel="external">{item.term.label}</a>
                      <code>{item.term.curie}</code>
                      {#if item.note}<span class="note">{item.note}</span>{/if}
                    {:else}
                      <span class="muted">No SSTIM term yet</span>
                    {/if}
                  </td>
                  <td data-label="Match">{item.term ? (item.match === 'same' ? 'Same technique' : 'Nearest term') : 'None'}</td>
                  <td data-label="Source"><a href={item.source} rel="external">Page</a></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <p class="footnote">
          A mapping names the shared term for the product’s own word. It does not state that SSTIM has
          checked what the product delivers, how well, or with what effect.
        </p>
      {/if}
    </section>

    {#if !compact}
      <section class="block">
        <svelte:element this={subHeading} class="sub">Capabilities and settings <span class="basis reported">Reported</span></svelte:element>
        <ul class="plain">
          {#each reported.capabilities as item (item.label)}
            <li>
              <strong>{item.label}.</strong>
              <q>{item.quote}</q>
              <a href={item.source} rel="external">Source</a>
              {#if item.term}
                <span class="term-line">SSTIM: <a href={item.term.graph} rel="external">{item.term.label}</a> <code>{item.term.curie}</code>{item.note ? `. ${item.note}` : ''}</span>
              {/if}
            </li>
          {/each}
        </ul>
      </section>

      <div class="two">
        <section class="block">
          <svelte:element this={subHeading} class="sub">AI access it operates <span class="basis reported">Reported</span></svelte:element>
          <ul class="plain">
            {#each reported.aiAccess as item (item.url)}
              <li>
                <a href={item.url} rel="external">{item.label}</a>
                {#if item.quote}<q>{item.quote}</q>{/if}
              </li>
            {/each}
          </ul>
          <p class="footnote">Operated by the product’s owner, not by SSTIM.</p>
        </section>
        <section class="block">
          <svelte:element this={subHeading} class="sub">Public documentation</svelte:element>
          <ul class="plain">
            {#each reported.documentation as item (item.url)}
              <li><a href={item.url} rel="external">{item.label}</a></li>
            {/each}
          </ul>
        </section>
      </div>

      <section class="block scope">
        <svelte:element this={subHeading} class="sub">Scope, in its own words</svelte:element>
        <p><q>{reported.scope.quote}</q> <a href={reported.scope.source} rel="external">Source</a></p>
        <p><q>{reported.platforms.quote}</q> <a href={reported.platforms.source} rel="external">Source</a></p>
      </section>
    {/if}
  {/if}

  {#if !compact}
    <section class="block recorded">
      <svelte:element this={subHeading} class="sub">What SSTIM records <span class="basis record">SSTIM record</span></svelte:element>
      <p>{profile.description}</p>
      <dl class="record-facts">
        <div><dt>Persistent identifier</dt><dd class="iri"><a href={profile.iri}>{profile.iri}</a></dd></div>
        {#if profile.organization}
          <div>
            <dt>Responsible organization</dt>
            <dd><a href={profile.organization.graph} rel="external">{profile.organization.name ?? profile.organization.iri}</a></dd>
          </div>
        {/if}
        {#if profile.frameworks.length}
          <div>
            <dt>Framework it implements</dt>
            <dd>
              {#each profile.frameworks as framework, index (framework.iri)}
                {index ? ', ' : ''}<a href={framework.graph} rel="external">{framework.label}</a>
              {/each}
            </dd>
          </div>
        {/if}
        {#if profile.protocols.length}
          <div>
            <dt>Protocols it implements</dt>
            <dd>
              {#each profile.protocols as protocol, index (protocol.iri)}
                {index ? ', ' : ''}<a href={protocol.graph} rel="external">{protocol.label}</a>
              {/each}
            </dd>
          </div>
        {/if}
        {#if profile.partOf}
          <div><dt>Component of</dt><dd><a href={profileRoute(profile.partOf.path)}>{profile.partOf.label}</a></dd></div>
        {/if}
        {#if profile.parts.length}
          <div>
            <dt>Components</dt>
            <dd>
              {#each profile.parts as part, index (part.iri)}
                {index ? ', ' : ''}<a href={profileRoute(part.path)}>{part.label}</a>
              {/each}
            </dd>
          </div>
        {/if}
        {#if profile.license}<div><dt>Licence</dt><dd><a href={profile.license} rel="external">{profile.license.replace('https://', '')}</a></dd></div>{/if}
        <div><dt>Record created, last changed</dt><dd>{profile.created}, {profile.modified}</dd></div>
        {#if profile.sources.length}
          <div>
            <dt>Sources of the record</dt>
            <dd class="sources">
              {#each profile.sources as source (source)}<a href={source} rel="external">{source.replace('https://', '')}</a>{/each}
            </dd>
          </div>
        {/if}
        {#if profile.validation?.conforms}
          <div><dt>Validation</dt><dd>Conforms to <code>{profile.validation.shape}</code>, checked when this page was built</dd></div>
        {/if}
      </dl>
    </section>
  {/if}
</article>

<style>
  .profile {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    color: var(--app-text);
  }
  .profile.compact {
    padding: 1.1rem 1.2rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: calc(var(--app-radius) * 2);
    background: var(--app-surface);
    box-shadow: 0 10px 30px color-mix(in srgb, var(--app-text-strong) 8%, transparent);
    gap: 0.8rem;
  }
  /* Pico gives article > header its own band, margins and border; this card's
     head is plain content. */
  .profile-head { display: grid; gap: 0.55rem; margin: 0; padding: 0; border: 0; background: none; }
  .identity { display: flex; align-items: center; gap: 0.75rem; }
  .monogram {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 2.6rem;
    height: 2.6rem;
    border-radius: calc(var(--app-radius) * 2);
    background: color-mix(in srgb, var(--app-accent) 14%, var(--app-surface));
    color: var(--app-accent);
    font-size: 1.25rem;
    font-weight: 800;
  }
  .kind {
    margin: 0;
    color: var(--app-muted);
    font-size: 0.7rem;
    font-weight: 750;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  .name { margin: 0.1rem 0 0; color: var(--app-text-strong); font-size: clamp(1.35rem, 3vw, 1.9rem); line-height: 1.15; }
  .compact .name { font-size: 1.35rem; }
  .summary { margin: 0; font-size: 0.95rem; line-height: 1.55; }
  .compact .summary { font-size: 0.88rem; }
  .attribution { color: var(--app-muted); font-size: 0.78rem; }
  q { quotes: '“' '”'; }
  .links { display: flex; flex-wrap: wrap; gap: 0.35rem 0.9rem; font-size: 0.82rem; font-weight: 650; }
  .links a.strong { margin-left: auto; }

  .facts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr));
    gap: 0.5rem 1rem;
    margin: 0;
    padding: 0.75rem 0;
    border-block: var(--app-border-width) solid var(--app-border);
  }
  .compact .facts { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .facts dt, .record-facts dt { color: var(--app-muted); font-size: 0.7rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  .facts dd, .record-facts dd { margin: 0.15rem 0 0; font-size: 0.86rem; line-height: 1.45; }
  .iri { overflow-wrap: anywhere; font-family: var(--app-font-mono); font-size: 0.76rem !important; }

  .basis {
    display: inline-block;
    margin-left: 0.3rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    font-size: 0.6rem;
    font-weight: 750;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    vertical-align: 0.1em;
  }
  .basis.record { background: color-mix(in srgb, var(--app-ok) 14%, var(--app-surface)); color: color-mix(in srgb, var(--app-ok) 60%, var(--app-text-strong)); }
  .basis.reported { background: color-mix(in srgb, var(--app-warn) 14%, var(--app-surface)); color: color-mix(in srgb, var(--app-warn) 75%, var(--app-text-strong)); }

  .block .sub { margin: 0 0 0.55rem; color: var(--app-text-strong); font-size: 1rem; }
  .compact .block .sub { font-size: 0.85rem; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0; padding: 0; list-style: none; }
  .chips li {
    display: inline-flex;
    align-items: baseline;
    gap: 0.35rem;
    margin: 0;
    padding: 0.2rem 0.55rem;
    border: 1px solid var(--app-border);
    border-radius: 999px;
    font-size: 0.76rem;
    font-weight: 650;
    list-style: none;
  }
  .chips li.unmapped { border-style: dashed; color: var(--app-muted); }
  .chip-term { color: var(--app-muted); font-family: var(--app-font-mono); font-size: 0.64rem; font-weight: 500; }
  .footnote { margin: 0.5rem 0 0; color: var(--app-muted); font-size: 0.76rem; line-height: 1.5; }

  .table-wrap { overflow-x: auto; }
  table { width: 100%; margin: 0; border-collapse: collapse; font-size: 0.84rem; }
  th, td { padding: 0.5rem 0.6rem; border-bottom: 1px solid var(--app-border); text-align: left; vertical-align: top; }
  thead th { color: var(--app-muted); font-size: 0.7rem; letter-spacing: 0.04em; text-transform: uppercase; }
  tbody th { color: var(--app-text-strong); font-weight: 650; }
  td code, .term-line code { display: block; color: var(--app-muted); font-size: 0.7rem; background: none; padding: 0; }
  .note { display: block; margin-top: 0.2rem; color: var(--app-muted); font-size: 0.74rem; }
  .muted { color: var(--app-muted); }

  .plain { display: grid; gap: 0.55rem; margin: 0; padding: 0; list-style: none; font-size: 0.86rem; line-height: 1.5; }
  .plain li { margin: 0; list-style: none; }
  .plain q { display: block; color: var(--app-text); }
  .term-line { display: block; margin-top: 0.15rem; color: var(--app-muted); font-size: 0.78rem; }
  .term-line code { display: inline; }
  .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 1rem; }
  .scope p { margin: 0 0 0.4rem; font-size: 0.86rem; }

  .recorded {
    padding: 1rem;
    border: var(--app-border-width) solid color-mix(in srgb, var(--app-ok) 40%, var(--app-border));
    border-radius: calc(var(--app-radius) * 1.6);
    background: color-mix(in srgb, var(--app-ok) 4%, var(--app-surface));
  }
  .recorded > p { margin: 0 0 0.75rem; font-size: 0.88rem; line-height: 1.55; }
  .record-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 0.65rem 1.2rem; margin: 0; }
  .sources { display: grid; gap: 0.15rem; overflow-wrap: anywhere; }

  @media (max-width: 560px) {
    thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    tbody tr { display: grid; gap: 0.2rem; padding: 0.55rem 0; border-bottom: 1px solid var(--app-border); }
    tbody th, tbody td { padding: 0; border: 0; }
    td code { overflow-wrap: anywhere; }
    td[data-label]::before { content: attr(data-label) ': '; color: var(--app-muted); font-size: 0.74rem; }
  }
</style>
