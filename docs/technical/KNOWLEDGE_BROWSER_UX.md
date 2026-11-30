# Knowledge Browser — UX Enhancement Backlog

> Living notes on UX and UI improvements for the BSC Lab knowledge browser
> (RDF ontology graph viewer, annotation surface, SPARQL interface).
> Last updated: 2026-08-09. Update when ideas land or get superseded.

This is not a hard roadmap. Items are unranked except by category. Each
entry states the *user-visible value* and a one-line implementation hint.
The browser lives at `/graph` — behind the public entrance since 2026-07-18
([`PUBLIC_ENTRANCE.md`](PUBLIC_ENTRANCE.md)), which keeps Cytoscape and ontology
parsing off the site's first paint. It is implemented in `src/ui/graph/`,
`src/ui/annotation/`, `src/ui/navigation/`, and `src/ui/sparql/`.

---

## Currently implemented

The feature list is in [`CHANGELOG.md`](../../CHANGELOG.md) and the code in
`src/ui/graph/`. What is worth carrying forward is the reasoning, because these
are the choices a future change could quietly undo:

- **Arrival asks where to start.** `/graph` opened on the whole term space:
  749 nodes, 880 edges, about 7.5 seconds of layout, at a fit zoom where none
  of the labels resolve. "Explore the ontology" is the first button on the
  entrance, so that view was the project's answer to "what is SSTIM", and it
  answered with a hairball. Measuring every concern scope showed the cost was
  never parsing the ontology: each one loads in roughly 2.8 seconds whatever
  its size, so the 7.5 seconds was laying out 749 nodes. Legibility has a hard
  edge between 40 and 84 nodes, which is what decides the six entry points in
  `entryChooser.js`. The reader chooses rather than getting a new default,
  because SSTIM is a universal standard and BioSynCare is one audio-focused
  application of it (`SSTIM_DIRECTIONS.md`): opening every visit on Frequency
  bands, much the most legible of these graphs, would tell a standards reviewer
  the opposite of what the project claims about its own scope. Two constraints
  hold it together, both pinned in `entryChooser.test.js`. A URL that already
  names a scope or a camera (`view`, `layer`, `module`, `hide`, `zoom`,
  `focus`) or carries a node hash never sees the chooser, because w3id.org
  resolves into this page and a published link has already said where it wants
  to land. And `layerFilters` is deliberately not part of the "already scoped"
  test: it always carries a value, so testing it would suppress the chooser on
  every arrival and quietly restore the old behaviour.

- **The scope picker has axes, not a list.** One flat list of 18 entries silently
  served three different questions, so "Core OWL classes", "Ecosystem focus" and
  "Frequency bands" read as mutually exclusive when they are not. It is now three
  multi-select axes — **Layer** (provenance), **Module** (ADR 0043 ownership),
  **Concern** (concept schemes) — plus node type on the legend. Selections union
  within an axis and intersect across axes. All 18 legacy `?view=` tokens still
  resolve, because w3id.org routes deep-link into this page.
- **The Module axis is generated from `manifest.json`**, never hand-listed —
  ADR 0043 §5 makes the manifest the one bill of materials, and this picker was
  the last inventory not derived from it. `src/rdf/navigator-contract.test.mjs`
  fails if they diverge. A term is attributed by the named graph of its
  *declaring* quad, and every SSTIM term is declared in exactly one module, so
  attribution is unambiguous.
- **Set-aside is session-only and always visible.** Hub nodes dominate a force
  layout, so nodes can be removed from the canvas without changing scope — but
  the count sits permanently beside Nodes/Edges, so a hand-pruned canvas can
  never be mistaken for the ontology itself. Deliberately never written to the
  URL.
- **Annotations fail closed.** Notes default to private, and an unrecognised
  visibility value is treated as private. Public notes serialize to a shared
  named graph, private ones to a per-user graph. RDF uses `oa:bodyValue`,
  whitelisted OA motivations, and pseudonymous agent IRIs — the Firebase auth ID
  never appears in exported RDF (audit KR-12). Nor does it appear in what a
  reader is served: a public note's stored copy holds its text, target and
  dates, and a name only if its author chose to sign, never the email
  address's local part (GB-03).
- **CURIEs display, IRIs persist.** The IRI row shows `sstim:X`, but `href`,
  tooltip, and Copy all use the full canonical IRI, so the citable form never
  disappears. `toCurie()` lives beside the prefix table in
  `src/rdf/namespaces.js`.
- **Hash deep links are bidirectional.** `/graph#highTheta` selects the node;
  selection writes back with `history.replaceState`, so a URL is shareable
  without polluting the back stack. `/#term` still works via a forwarding shim
  on the entrance.
- **A deep link carries its framing, and says where it landed.** The hash names
  the node; `?zoom=` says how closely it is framed, `?focus=neighborhood`
  whether the graph is folded to its neighborhood, and `?depth=2` how far that
  fold reaches (one hop unless a link says two). On arrival the node is
  centred and blinks a halo four times, because in a canvas of hundreds a static
  selection ring reads as "something is selected", not "this one". Three
  constraints hold this together, in `src/ui/graph/deepLink.js`:
  **pan is deliberately not in the URL** — the cose layout is re-run unseeded on
  every load, so a captured pan coordinate would frame empty canvas on the
  recipient's screen; the node hash is the anchor and zoom is the only camera
  value that survives a relayout. The blink runs at 2.08 Hz, under the
  three-per-second ceiling `flashSafety.js` models from WCAG 2.3.1 — a flashing
  affordance in a sensory-stimulation app is a safety surface, so the rate is
  asserted against `FLASH_SAFE_MAX_HZ` in a test, and reduced motion or visual
  stimulation switched off holds one steady halo instead. And `?focus=` is
  dropped when its node does not resolve, so focus can never be armed with no
  selection and no button to turn it off.
- **A link arrives in its node's neighbourhood.** A link that states no
  `?focus=` folds the graph to the node it names and that node's neighbours.
  The whole graph used to be the default, from when it was small enough to read
  around a node; at over a thousand nodes it buried whatever a link named, a
  protocol under its own hundred-character label and a term among hundreds of
  others, while the widest neighbourhood is 36 nodes. This is what every w3id
  identifier gets, since no route states a framing. `focus=none` asks for the
  whole graph, Exit focus gives it in one click, and the view writes both
  states, so a shared link still opens on what its sender saw
  (`focusOnArrival` and `focusParamFor` in `deepLink.js`).
- **Focus lays the neighbourhood out around its node.** Folding the graph used
  to leave the neighbours where the full layout had put them, scattered over a
  canvas of hundreds, so the fit framed them at a fifth of normal size. Entering
  focus now places the selected node at the centre and its neighbours in rings,
  a dozen in the first and eight more in each further one, grouped by kind; and
  leaving it puts every node back where the full layout had it. Two hops, or a
  fold around several nodes at once, do not sit on rings around one node, so
  those are laid out by a force layout over the folded nodes alone, and leaving
  restores the full layout in the same way.
- **A property arrives as what it connects.** A property is drawn as edges, one
  from each class in its domain to each range, and every rule above was written
  for nodes. A link to one, from its w3id IRI or from a Patch Studio knob,
  selected the property in the panel while the banner called it "not a node in
  this graph… or a typo" over the whole graph, and a datatype property's edges
  were not even drawn, its layer being off by default. Now the link turns the
  property's edge layer on, folds the graph to the ends of every edge drawn for
  it, laid out in two columns (what it links from on the left, what it links to
  on the right), and the banner says it is a property. The property panel has
  the same Focus toggle as a node's (`propertyEnds` and `propertyFocusPositions`
  in `deepLink.js`). A term the loaded data defines but the graph does not draw,
  such as a property that leaves its domain and range to SHACL, is reported as
  exactly that, with its reference entry, rather than as a possible typo.
- **A link can carry a proposal.** `/graph/#draft=1.<payload>` carries a
  proposed change to SSTIM: a short header (`# title:`, `# why:`, `# select:`,
  `# depth:`) and plain Turtle, deflated into the fragment, which browsers do
  not send to servers ([ADR 0039](../decisions/0039-sharing-model-and-the-shared-backend-question.md),
  Tier 1, applied to RDF). The navigator draws it beside SSTIM and never in it.
  The Turtle is parsed into a store of its own, in the named graph
  `urn:x-sstim:workbench:draft`, so neither SPARQL nor the default graph sees
  it, and it is plain Turtle only, so it cannot name a graph of its own. It is
  projected over the types, labels and schemes of the existing terms it
  mentions. What it adds gets a dashed outline and a `+` before its label. An
  existing entry it would change keeps SSTIM's own text, gets a double outline,
  and lists the proposed statements apart. The relations it states are dashed
  and labelled. All of it is drawn in the skin's `--app-proposal` colour, which
  holds AA contrast as text in every skin. A banner gives the title, the reason
  and a count, says the proposal is not part of SSTIM and was sent to no
  server, folds the graph to one or two hops around what the proposal
  introduces, shows its Turtle as text, and gives the file back. The input is
  treated as hostile: a link is at most 8,000 characters when made and 32,000
  when read, inflates to at most 256 KB, holds at most 4,000 statements, and is
  checksummed. Only `http(s)` IRIs are drawn or linked, and a proposed entry's
  IRI is shown as text, since it resolves nowhere yet. Make a link with
  `node scripts/draft-link.mjs proposal.ttl`, which refuses a file the
  navigator could not open or one too large for a link (attach that file
  instead); `--page` points it at a local navigator. A link shows a proposal;
  it does not submit one, which is what the
  [contribution form](https://w3c-cg.github.io/sstim/contribute/) is for. The
  format is `src/ui/graph/draftLink.js`, the drawing `draftOverlay.js`, and the
  encoding `src/portability/linkCodec.js`, shared with patch links.
- **The navigator fits a phone and a tablet.** The three panes (a 248px
  filter sidebar, the canvas, a 360px detail panel) had no narrow layout, so a
  tablet's canvas was 160px wide and a phone's had none at all. Below 1100px the
  sidebar is a drawer opened by a Filters button on the canvas; on a phone,
  upright or sideways, Center, Fit and Relayout move onto the canvas too and the
  top bar keeps only the scope and the search; upright, the detail is a section
  below the canvas that appears only while something is selected, so a term
  reached from its w3id IRI is readable on the first screen. The top bar
  publishes its real height (`--app-topbar-height`) and a `ResizeObserver`
  tells cytoscape when its container changes size, which it does not notice by
  itself (the arrival banner closing used to leave a stale canvas). On a
  portrait canvas, disconnected nodes are packed below the main cluster rather
  than beside it, where the pair made a wide strip the fit shrank to specks.
- **A record's canvas label is short; its panel keeps the whole.** A record's
  `rdfs:label` is written for the panel, and a published protocol's runs past a
  hundred characters, ending in its citation. On the canvas it is drawn by its
  citation ("Thaut et al. 1996"), with the opening words of its title where two
  records share one, and any other record label is cut at a word after 40
  characters (`src/rdf/recordLabels.js`). The panel heads such a record with the
  citation and puts the title beneath it.
- **The opening camera is decided in exactly one place.** Selection, focus and
  relayout all end in a fit, and Svelte gives no ordering guarantee between an
  effect flush and the mount continuation — a link's zoom was set and then
  silently overwritten a frame later. `restoreInitialCamera()` now runs last and
  cancels the in-flight fit, and the focus effect primes on its first run
  instead of fitting. Do not "simplify" that priming away.
- **Animation is one setting.** Fade, pan, and fit share a single
  `transitionMs` with `ease-in-out-cubic`, so in and out feel symmetric and the
  camera and visibility changes finish together.
- **The loader is built for a blocked main thread.** Opening the graph is a few
  seconds of solid synchronous JavaScript, and the Pico `aria-busy` spinner
  froze mid-spin through all of it — a stopped spinner reads as a crashed page.
  Three things fix that, and each is load-bearing:
  1. **The constructor no longer runs a layout.** It ran a full cose that
     `relayoutGraph()` then immediately re-ran over the same nodes — two
     four-second layouts, one of them discarded. It seeds with `grid` now, and
     `COSE_OPTIONS.randomize` is what stops the surviving run from settling into
     a stretched ribbon from a regular lattice. Mount work went 9.9 s → 5.2 s.
  2. **`buildGraphElements` takes an awaited `onProgress`.** `await` on its own
     never yields to the renderer — it drains microtasks and returns on the same
     task — so an entirely `async` projection still painted nothing for a
     second. The builder awaits the callback and the caller returns a real yield
     (`src/ui/loading/renderYield.js`), which is what makes sixteen stages
     sixteen chances to paint.
  3. **Everything that moves in `LoadingPanel` animates transform or opacity
     only.** Those run on the compositor, which keeps ticking while the main
     thread is locked — verified by capturing frames 150 ms apart during the
     cose block. Anything animating width, top or background-position freezes
     exactly when the loader is most needed.
  The progress bar is deliberately nullable: the layout is one atomic block with
  no honest fraction, so it shows perpetual motion rather than a bar parked at
  100% while the page is still stuck.

Also present: single-row top bar, keyboard shortcuts (`/` `Enter` `Esc` `c` `x`
`f` `r` `h`/`?`), Copy IRI, direction-ordered Connections with per-edge-kind
filter pills, 1-hop neighborhood focus, and the `/profile/` page that supplies
annotation author names.

---

## Open follow-ups (user-flagged)

### Focus this neighborhood — refinements
- Add a "show other nodes, transparent" mode so the focus dims the rest of the
  graph instead of hiding it (different visual idiom from the current fade-out
  + collapse, useful when you want to keep the global layout in view).
- A hop-depth control beside the focus toggle. A fold reaches one or two hops
  (`?depth=`, `MAX_DEPTH` in `deepLink.js`), but the `1 hop | 2 hops` control
  exists only in a proposal's banner. Three or more are not offered: past the
  first hop a node with more than 16 connections (`HUB_LIMIT`) is shown but not
  walked through, since a class met at hop one would otherwise bring every one
  of its instances with it.

### Connections palette polish
- Make the per-edge-kind pill / card colors track the left-rail edge layer
  swatches more closely (verify under the dark theme).

## Connections Panel

- **Optional grouping by edge kind.** Currently grouped by direction. For hub
  classes with 20 subclasses an alternate "by kind" mode (or a small toggle)
  would avoid one giant flat list.
- **Hover preview on canvas.** Hovering a connection card flashes the matching
  node and edge in Cytoscape (e.g. yellow outline) without changing selection.
  `cy.getElementById(id).addClass('preview')` / `removeClass`.
- **Path between two nodes.** Pin a "from" node, pick a "to" node, run BFS on
  the cy graph and highlight the shortest path. Useful for "how is X related
  to Y?".
- **Multi-hop expand.** Two hops exist (`?depth=2`, and the control in a
  proposal's banner); a control on the focus button itself is the open item
  under the focus refinements above.

## Selection & Navigation

- **Pin selection.** Lock the panel so a background tap doesn't deselect —
  useful when comparing notes against the canvas.
- **Side-by-side comparison.** Pin two nodes, render two stacked detail
  panels. Useful for diffing classes or vocabularies.
- **Breadcrumb / back stack.** A small back-arrow at the top of the panel that
  steps back through the selection history; explore-then-retreat without
  losing your place.
- **Recent / pinned nodes.** Quick-access list of recently visited or starred
  nodes, persisted to `localStorage`.
- **Keyboard navigation in connections list.** `j`/`k` (or arrows) to move
  through the list, `Enter` to follow.

## Search & Filtering

- **Regex / by-kind / by-scheme search.** Power-user toggles in the search
  popover.
- **Find by IRI.** Paste an IRI to jump straight to the node.
- **Layer presets.** Save the current edge/node-toggle combination + scope as a
  named preset (e.g. "Vocabulary only", "Frequency hierarchy"); restore from a
  menu. The Module axis already ships the published-profile case (Kernel /
  Core / Core Plus / Full); what is left is *user-defined* presets spanning all
  four axes plus the edge-layer toggles.

## Annotation

- **Edge-aware annotations.** Tap an edge → panel populates with edge metadata
  (property IRI, domain, range, label) and lets you annotate the *relationship*,
  not just the endpoints. Cytoscape edge-tap handler not yet wired.
- **Multilingual labels surfaced.** `sstim-vocab.ttl` carries `skos:prefLabel`
  in en/it/pt/es. Show a small chip row under the title and let the description
  block follow the user's preferred language. `buildGraphElements` would need
  to retain the full label map.
- **Annotation export.** Download all annotations as Turtle (in a named
  graph) so they round-trip with the rest of the ontology.
- **Annotation tags.** Free-form or controlled-vocab tags on each note,
  filterable from the annotation list.
- **Reply / threaded notes.** For collaborative scenarios.

## Visualization

- **Density slider.** Live control over `nodeRepulsion` / `idealEdgeLength` so
  the user can spread out a clumped layout without re-running every time.
- **Edge labels on hover.** Most edge kinds suppress labels for legibility;
  show the label on the edge only while the cursor is on it.
- **Color-blind friendly palette toggle.** Alternate palette for SKOS schemes
  and edge kinds.
- **Collapse subtrees.** Click a small fold affordance on a class to hide its
  subclasses; restore on click.
- **WebGL renderer for very large graphs.** Cytoscape's canvas renderer can
  stutter past a few thousand nodes; consider Sigma.js or a PixiJS-backed
  Cytoscape extension when scale demands it.

## Stats & Context

- **Stats persist alongside selection.** Currently the right pane swaps stats
  for selection. Keep a 1-line summary ("95 nodes · 93 edges visible") at the
  bottom of the panel during selection.
- **Per-kind counts in the legend.** Mirror the stats card on the legend
  swatches in the left rail.
- **SHACL validation indicator per node.** A small badge (✓ / ⚠) showing
  whether the selected node passes SHACL validation; inspect violations on
  click. SHACL is already in the stack via `rdf-validate-shacl`.

## URL & Sharing

- **Reflect edge-layer toggles in the URL.** The selected node's IRI is in the
  hash, all four scope axes are in the query string (`?layer=`, `?module=`,
  `?view=`, `?hide=`, each omitted at its default), and the framing follows in
  `?zoom=` / `?focus=` / `?depth=`. The edge-layer checkboxes are the remaining piece of
  filter state that a shared link does not carry.
- **Permalinks per node.** A "share" button next to "Copy IRI" that copies the
  full BSC Lab deep-link (`https://labiosyncare.github.io/#X`; `/graph#X` once
  the entrance ships) rather than the canonical IRI.
- **w3id HTML branches → `/graph`.** The redirect config is merged and live
  (2026-07-17, perma-id/w3id.org#6378); every HTML conneg branch currently
  303s to the bare root. Once the entrance ships, optionally retarget the
  HTML branches to `/graph` in a future bundled w3id PR. A per-route prefix
  hint (`/graph` vs a `/graph/vocab` alias deciding whether bare hashes
  resolve `sstim:` or `sstim-v:` first) remains possible then.
- **Export as image.** PNG / SVG export of the current canvas viewport. PNG is
  built in to Cytoscape; SVG via `cytoscape-svg`.

## Accessibility & Responsiveness

- **Focus rings on interactive elements.** Audit all custom buttons (close,
  copy, focus, neighbor cards) for visible `:focus-visible` outlines.
- **Tablet / narrow viewport.** The three-column layout breaks under ~900 px;
  side panels should collapse to drawers.
- **Light theme toggle.** The current dark theme is hard-coded. A
  `prefers-color-scheme` audit would tell us how much would need to change.
- **Reduced motion.** Honor `prefers-reduced-motion` for the cy.animate
  centering transitions.

## Performance & Scale

- **Lazy Comunica import.** Per CLAUDE.md, both Cytoscape and Comunica are
  heavy. Cytoscape is already lazy-loaded; do the same for Comunica when the
  SPARQL panel opens.
- **Position cache.** Avoid re-running the cose layout on every toggle. Cache
  positions and only relayout when topology genuinely changes.
- **Incremental layout, so the page stays responsive.** The remaining freeze is
  one cose run. `core.layout({ ...COSE_OPTIONS, animate: true, refresh: 30 })`
  plus `promiseOn('layoutstop')` spreads the same iterations across animation
  frames, so nothing blocks and the graph visibly settles into place. Measured
  at 4.9 s against 3.8 s blocking — ~27% more wall-clock for a live page — and
  it makes `relayoutGraph()` async, which the mount sequence, the scope-change
  path and `setStrayMode` all have to await. Worth doing; not free.
- **Off-main-thread RDF parsing.** Move N3.js parsing into a Web Worker for
  the initial load so the UI doesn't block on multi-MB ontologies.
- **Incremental ontology load.** Stream concepts and SHACL shapes as they
  parse, so the canvas paints early.

---

## Notes for future revisions

- When an item lands, move it from its category up to **Currently Implemented**
  with a short description of what shipped.
- When an item is rejected or superseded, remove it rather than keep it as a
  graveyard — the README is for what we *might* still do.
- Cross-link to ADRs in `docs/decisions/` if a backlog item turns into an
  architectural choice (e.g. swapping Cytoscape for Sigma).
