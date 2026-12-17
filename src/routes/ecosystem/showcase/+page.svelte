<script>
  import { page } from '$app/state'
  import { applicationRoute, canonicalPageUrl } from '../../../config/applicationUrls.js'
  import { PROFILE_REQUEST_URL } from '../../../ui/ecosystem/directoryState.js'
  import AiQuestions from '../../../ui/ecosystem/profile/AiQuestions.svelte'
  import ProductProfile from '../../../ui/ecosystem/profile/ProductProfile.svelte'
  import RepresentationViews from '../../../ui/ecosystem/profile/RepresentationViews.svelte'
  import StatusLadder from '../../../ui/ecosystem/profile/StatusLadder.svelte'
  import { jsonLdScript, profileRoute, statusLadder } from '../../../ui/ecosystem/profileModel.js'
  import {
    CHATGPT_PLUGIN_URL,
    MCP_REGISTRY_URL,
    SSTIM_MCP_ENDPOINT,
    ghBlob,
  } from '../../../ui/externalLinks.js'
  import PageMeta from '../../../ui/seo/PageMeta.svelte'

  const { data } = $props()
  const profile = $derived(data.profile)
  const reported = $derived(profile.reported)

  // What each stage of the path from product information to AI-assisted
  // discovery does today. Kept beside the copy it qualifies, and repeated in
  // docs/ecosystem/PRODUCT_PROFILES.md's capability matrix.
  const STAGES = [
    { label: 'Public profile', state: 'operational', note: 'This page and the profile page' },
    { label: 'Persistent identifier', state: 'operational', note: 'Resolves at w3id.org' },
    { label: 'Machine-readable record', state: 'operational', note: 'Turtle and JSON-LD' },
    { label: 'Knowledge graph links', state: 'operational', note: 'To SSTIM terms and records' },
    { label: 'AI assistants: shared terms', state: 'operational', note: 'Through SSTIM Reference' },
    { label: 'AI assistants: product records', state: 'operational', note: 'Directory search in SSTIM Reference' },
    { label: 'Search across products by technique', state: 'planned', note: 'Awaits ADR 0072' },
  ]
  const STATE_LABELS = { operational: 'Works today', planned: 'Planned' }

  const pageUrl = $derived(canonicalPageUrl(page.url.pathname))
  const jsonLd = $derived(jsonLdScript({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    ...(pageUrl ? { '@id': pageUrl, url: pageUrl } : {}),
    name: 'See a product example: how a sensory technology is represented in SSTIM',
    about: { '@type': 'SoftwareApplication', '@id': profile.iri, name: profile.label },
    isPartOf: { '@type': 'WebSite', name: 'SSTIM Workbench' },
  }))
</script>

<PageMeta
  title="See a product example: a sensory technology in SSTIM | SSTIM Workbench"
  description="Follow one real sensory-stimulation product through SSTIM: a public profile, a persistent identifier, a record software can fetch, knowledge graph links, and what AI assistants can and cannot answer about it today."
  {jsonLd}
/>

<main class="showcase">
  <header class="hero">
    <div class="hero-copy">
      <p class="eyebrow">Product example · {profile.label}</p>
      <h1>One description of a sensory technology, readable by people, software and AI</h1>
      <p class="lede">
        Follow a real product through SSTIM, the open sensory stimulation vocabulary developed in a W3C
        Community Group: a public profile, a permanent identifier, a record any software can fetch, links
        into a shared knowledge graph, and the questions AI assistants can, and cannot yet, answer about it.
        Every statement says where it comes from.
      </p>
      <ul class="stages" aria-label="What works today">
        {#each STAGES as stage (stage.label)}
          <li class={stage.state}>
            <span class="stage-state">{STATE_LABELS[stage.state]}</span>
            <strong>{stage.label}</strong>
            <span class="stage-note">{stage.note}</span>
          </li>
        {/each}
      </ul>
      <nav class="hero-actions" aria-label="Next steps">
        <a class="primary" href="#represent">Represent your technology</a>
        <a href={applicationRoute('/ecosystem/integration/')}>Explore integration possibilities</a>
        <a href="#ask">What AI can answer</a>
      </nav>
    </div>
    <div class="hero-card">
      <ProductProfile {profile} compact />
    </div>
  </header>

  {#if reported?.affiliation}
    <p class="disclosure">
      <strong>Disclosure.</strong> {reported.affiliation} Nothing here is an endorsement by SSTIM or by the
      W3C, and a profile says nothing about whether a product is safe or effective.
    </p>
  {/if}

  <section id="views" class="section" aria-labelledby="views-heading">
    <p class="kicker">One record</p>
    <h2 id="views-heading">The same information, five ways</h2>
    <p class="section-lede">
      People read a profile, assistants read text, software reads data, researchers follow links, and
      developers write code. All five views below come from one profile object, built from SSTIM’s record
      and the product’s own documentation, so they cannot drift apart.
    </p>
    <RepresentationViews {profile} pathname={page.url.pathname} outputs={reported?.exampleOutputs?.outputs} outputsDate={reported?.exampleOutputs?.ran} />
  </section>

  <section id="ask" class="section" aria-labelledby="ask-heading">
    <p class="kicker">AI discovery</p>
    <h2 id="ask-heading">What AI assistants can answer today</h2>
    <p class="section-lede">
      Six questions a buyer, partner, clinician or developer might ask an assistant. Each is marked as live (run it
      here), recorded (a real call, with its date), partly answerable, or not yet answerable. None of the text
      is an assistant’s reply, and no assistant is claimed to recommend any product.
    </p>
    <AiQuestions {profile} catalogSize={data.others.length + 1} />

    <div class="access">
      <h3>Ask SSTIM yourself</h3>
      <ul>
        <li>
          <a href={CHATGPT_PLUGIN_URL} rel="external">Try SSTIM in ChatGPT</a>
          <span>SSTIM Reference in ChatGPT’s plugin directory, recorded as public on 12 December 2026.</span>
        </li>
        <li>
          <a href={ghBlob('plugins/README.md')} rel="external">Use SSTIM Reference in Claude</a>
          <span>Listed in the Claude directory for Claude, Claude Code and Cowork; or add the endpoint below as a custom connector.</span>
        </li>
        <li>
          <span class="endpoint"><code>{SSTIM_MCP_ENDPOINT}</code></span>
          <span>Any client that accepts a remote MCP server: read-only, no account, nothing to install.
            Also in the <a href={MCP_REGISTRY_URL} rel="external">official MCP Registry</a>.</span>
        </li>
      </ul>
      <p class="note">
        SSTIM Reference answers with SSTIM’s released definitions, and searches SSTIM’s directory of the field,
        returning product records and profile pages where they exist. A record identifies a product; what the
        product delivers, assistants learn from its profile page and its own sources.
      </p>
    </div>
  </section>

  <section id="checked" class="section" aria-labelledby="checked-heading">
    <p class="kicker">Trust</p>
    <h2 id="checked-heading">What has been checked, and what has not</h2>
    <p class="section-lede">
      “In SSTIM” can mean six different things. Each is shown separately, so no step is taken for another.
    </p>
    <StatusLadder steps={statusLadder(profile)} />
  </section>

  <section id="represent" class="section" aria-labelledby="represent-heading">
    <p class="kicker">Participation</p>
    <h2 id="represent-heading">Represent your technology</h2>
    <p class="section-lede">
      Any product, device, software platform or service in sensory stimulation can follow the same path, on the
      same terms. Profiles are free; SSTIM sells no placement and ranks no entry above another.
    </p>
    <ol class="steps">
      <li>
        <strong>Describe your technology</strong>
        <span>Send links to your public documentation and name its techniques in your own words.</span>
      </li>
      <li>
        <strong>Map it to SSTIM</strong>
        <span>Each of your terms is matched to a shared SSTIM term, or recorded as a gap the vocabulary should fill.</span>
      </li>
      <li>
        <strong>Validate the record</strong>
        <span>Your identity record is checked against SSTIM’s shapes; the build refuses one that does not conform.</span>
      </li>
      <li>
        <strong>Publish after your review</strong>
        <span>You approve the exact text. The record joins the next release with a permanent identifier.</span>
      </li>
      <li>
        <strong>Discovery and reuse</strong>
        <span>Your profile, directory entry, graph links and data become available to people, software and assistants.</span>
      </li>
    </ol>
    <dl class="terms">
      <div>
        <dt>You provide</dt>
        <dd>Public links and your own wording. No code, no data feed and no account on any SSTIM service.</dd>
      </div>
      <div>
        <dt>Stays under your control</dt>
        <dd>Your product, documentation, data and identifiers. A profile quotes and links; it never copies a private catalog.</dd>
      </div>
      <div>
        <dt>Becomes public</dt>
        <dd>The identity record, released openly (CC BY 4.0) and archived with each release, and the profile page quoting your public documentation.</dd>
      </div>
      <div>
        <dt>Updates</dt>
        <dd>Ask for a correction at any time. It reaches the profile with the next site update and the record with the next release; an objection removes the record from later releases.</dd>
      </div>
    </dl>
    <nav class="actions" aria-label="Participation">
      <a class="primary" href={PROFILE_REQUEST_URL} rel="external">Describe your technology</a>
      <a href={applicationRoute('/ecosystem/directory/#take-part')}>Propose or update a directory entry</a>
      <a href={applicationRoute('/ecosystem/directory/')}>Explore the directory</a>
      <a href={applicationRoute('/ecosystem/integration/')}>See how integration works</a>
      <a href={applicationRoute('/manual/first-example/')}>Developer resources</a>
    </nav>
    <p class="note">
      The procedure is public: <a href={ghBlob('docs/ecosystem/IMPLEMENTATION_PUBLICATION.md')} rel="external">publishing an implementation record</a>
      and <a href={ghBlob('docs/ecosystem/PRODUCT_PROFILES.md')} rel="external">product profiles</a>.
    </p>
  </section>

  {#if data.others.length}
    <section class="section others" aria-labelledby="others-heading">
      <h2 id="others-heading">Other product records</h2>
      <ul>
        {#each data.others as other (other.path)}
          <li>
            <a href={profileRoute(other.path)}>{other.label}</a>
            <span>{other.kind}, {other.reported ? 'with an owner-published profile' : 'identity record only'}</span>
          </li>
        {/each}
      </ul>
      <p class="note">Each is a project of SSTIM’s maintainer as well. Records of independently owned products are invited. <a href={applicationRoute('/implementation/')}>All product records</a></p>
    </section>
  {/if}
</main>

<style>
  .showcase {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.4rem;
    max-width: 1180px;
    margin: 0 auto;
    padding: 1.4rem 1.1rem 6rem;
    color: var(--app-text);
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: clamp(1rem, 3vw, 2.2rem);
    align-items: start;
  }
  .eyebrow, .kicker {
    margin: 0 0 0.4rem;
    color: var(--app-accent);
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  h1 {
    margin: 0;
    color: var(--app-text-strong);
    font-size: clamp(1.75rem, 3.6vw, 2.65rem);
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .lede { margin: 0.8rem 0 0; font-size: 1rem; line-height: 1.6; }

  .stages {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr));
    gap: 0.4rem;
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
  }
  .stages li {
    display: grid;
    gap: 0.1rem;
    margin: 0;
    padding: 0.5rem 0.65rem;
    border: var(--app-border-width) solid var(--app-border);
    border-left: 3px solid var(--app-ok);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    list-style: none;
  }
  .stages li.planned { border-left-color: var(--app-border); border-left-style: dashed; background: var(--app-surface-2); }
  .stage-state { color: var(--app-ok); font-size: 0.62rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; }
  .planned .stage-state { color: var(--app-muted); }
  .stages strong { color: var(--app-text-strong); font-size: 0.82rem; line-height: 1.3; }
  .stage-note { color: var(--app-muted); font-size: 0.72rem; }

  .hero-actions, .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
  .hero-actions a, .actions a {
    padding: 0.5rem 0.85rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    color: var(--app-text-strong);
    font-size: 0.84rem;
    font-weight: 650;
    text-decoration: none;
  }
  .hero-actions a.primary, .actions a.primary { border-color: var(--app-accent); background: var(--app-accent); color: var(--app-on-accent); }
  .hero-actions a:hover, .actions a:hover { border-color: var(--app-accent); }

  .disclosure {
    margin: 0;
    padding: 0.7rem 0.9rem;
    border-left: 3px solid var(--app-warn);
    border-radius: var(--app-radius);
    background: color-mix(in srgb, var(--app-warn) 7%, var(--app-surface));
    font-size: 0.84rem;
    line-height: 1.55;
  }

  .section { padding-top: 1.6rem; border-top: var(--app-border-width) solid var(--app-border); scroll-margin-top: calc(var(--app-header-height) + 1rem); }
  .section h2 { margin: 0; color: var(--app-text-strong); font-size: clamp(1.35rem, 2.6vw, 1.75rem); letter-spacing: -0.01em; }
  .section-lede { max-width: 80ch; margin: 0.5rem 0 1rem; font-size: 0.93rem; line-height: 1.6; }

  .access {
    margin-top: 1rem;
    padding: 1rem;
    border: var(--app-border-width) solid var(--app-border);
    border-radius: calc(var(--app-radius) * 1.6);
    background: var(--app-surface-2);
  }
  .access h3 { margin: 0 0 0.6rem; color: var(--app-text-strong); font-size: 1rem; }
  .access ul { display: grid; gap: 0.6rem; margin: 0; padding: 0; list-style: none; }
  .access li { display: grid; gap: 0.15rem; margin: 0; list-style: none; font-size: 0.84rem; }
  .access li > a { font-weight: 700; }
  .endpoint code { font-size: 0.8rem; overflow-wrap: anywhere; }
  .note { margin: 0.7rem 0 0; color: var(--app-muted); font-size: 0.8rem; line-height: 1.55; }

  .steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr));
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }
  .steps li {
    display: grid;
    align-content: start;
    gap: 0.3rem;
    margin: 0;
    padding: 0.85rem;
    border: var(--app-border-width) solid var(--app-border);
    border-top: 3px solid var(--app-accent);
    border-radius: var(--app-radius);
    background: var(--app-surface);
    font-size: 0.82rem;
    line-height: 1.5;
    list-style: none;
    counter-increment: step;
  }
  .steps strong { color: var(--app-text-strong); font-size: 0.9rem; }
  .steps strong::before { content: counter(step) '. '; color: var(--app-accent); }
  .terms { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 0.6rem 1.2rem; margin: 1rem 0 0; }
  .terms dt { color: var(--app-text-strong); font-size: 0.84rem; font-weight: 700; }
  .terms dd { margin: 0.2rem 0 0; font-size: 0.82rem; line-height: 1.5; }

  .others ul { display: grid; gap: 0.35rem; margin: 0.6rem 0 0; padding-left: 1.1rem; font-size: 0.88rem; }
  .others span { color: var(--app-muted); font-size: 0.8rem; }

  @media (max-width: 880px) {
    .hero { grid-template-columns: minmax(0, 1fr); }
  }
  @media (max-width: 520px) {
    .hero-actions a, .actions a { width: 100%; text-align: center; }
  }
</style>
