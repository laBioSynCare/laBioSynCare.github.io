// The framing half of a knowledge-browser deep link.
//
// The node hash (`#sstim-organization:junto-innovation-hub`) says *what* a link
// points at; this module says *how it is framed* when the reader arrives —
// `?zoom=`, `?focus=neighborhood`, and the arrival blink that makes the named
// node findable in a canvas of hundreds.
//
// Pure functions and constants only, no DOM and no cytoscape, so the contract a
// shared URL has to keep is unit-testable on its own. OntologyGraph.svelte is
// the only consumer.

import { FLASH_SAFE_MAX_HZ } from '../safety/flashSafety.js'

// Camera bounds, shared with the cytoscape instance so a link can never ask for
// a scale the canvas refuses.
export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 4

export const FOCUS_PARAM_VALUE = 'neighborhood'
// The explicit opposite: a node shown with the whole graph around it.
export const FOCUS_OFF_VALUE = 'none'

// Arriving on a node folds the graph to its neighbourhood unless the link says
// otherwise. The whole graph used to be the default, from when it was small
// enough to read around a node; at over a thousand nodes it buried whatever a
// link named, a protocol under its own long label and a term among hundreds of
// others. The neighbourhood is at most a few dozen nodes, and Exit focus is one
// click away.

/**
 * Read the framing parameters out of a query string.
 *
 * Zoom is the only camera value that can honestly travel in a URL. Pan
 * deliberately cannot: node positions come from a cose layout that is re-run on
 * every load and is not seeded, so a pan coordinate captured here would frame
 * empty canvas on the recipient's screen. The node hash is the anchor — the
 * reader lands centred on that node — and `?zoom=` says how closely. That pair
 * reproduces the sharer's framing independently of layout.
 *
 * `focus` is the stated value, `neighborhood` or `none`, or null when the link
 * states none, which focusOnArrival reads as the default, folded.
 *
 * @param {string} search `window.location.search`
 * @returns {{ zoom: number|null, neighborhoodFocus: boolean, focus: string|null }}
 */
export function parseViewParams(search) {
  const params = new URLSearchParams(search ?? '')
  const raw = Number(params.get('zoom'))
  const zoom = params.get('zoom') !== null && Number.isFinite(raw) && raw > 0
    ? Math.min(Math.max(raw, MIN_ZOOM), MAX_ZOOM)
    : null
  const stated = params.get('focus')
  const focus = stated === FOCUS_PARAM_VALUE || stated === FOCUS_OFF_VALUE ? stated : null
  return { zoom, neighborhoodFocus: focus === FOCUS_PARAM_VALUE, focus }
}

/**
 * Whether arriving on a node folds the graph to its neighbourhood: yes, unless
 * the link states `focus=none`.
 * @param {string|null} focus the `focus` parseViewParams read
 * @returns {boolean}
 */
export function focusOnArrival(focus) {
  return focus !== FOCUS_OFF_VALUE
}

/**
 * The `?focus=` value that makes a link reproduce this view. Both states are
 * written, so a shared link opens on what its sender saw even if the default
 * ever changes again.
 * @param {boolean} focused
 * @returns {string}
 */
export function focusParamFor(focused) {
  return focused ? FOCUS_PARAM_VALUE : FOCUS_OFF_VALUE
}

// ── A property's neighbourhood ──────────────────────────────────────────────
// A class or a concept is a node, and its neighbourhood is the nodes one edge
// away. A property is drawn as edges instead, one from each class in its domain
// to each range (a union domain draws several), so what it connects is the
// ends of those edges. Every arrival rule above was written for nodes, and a
// link to a property, from its w3id IRI or from a Patch Studio knob, selected
// the property but reported it "not a node in this graph" and left it buried
// in the whole graph.

/**
 * The ends of every edge drawn for one property, each listed once.
 *
 * Only edges of the selected edge's own kind count: an object property is also
 * the predicate of catalog relations between records, and a property's
 * neighbourhood is its domain and range, not every record that uses it.
 *
 * @param {Array<{ data?: object }>} elements graph elements
 * @param {{ iri?: string, kind?: string }} property the selected edge's data
 * @param {(id: string) => boolean} [shown] whether an end may be shown
 * @returns {{ sources: string[], targets: string[] }} a node that is both a
 *   source and a target (a property whose domain is its range) is a source
 */
export function propertyEnds(elements, property, shown = () => true) {
  const sources = new Set()
  const targets = new Set()
  if (!property?.iri) return { sources: [], targets: [] }
  for (const element of elements ?? []) {
    const data = element?.data
    if (!data?.source || data.iri !== property.iri || data.kind !== property.kind) continue
    if (!shown(data.source) || !shown(data.target)) continue
    sources.add(data.source)
    targets.add(data.target)
  }
  for (const id of sources) targets.delete(id)
  return { sources: [...sources], targets: [...targets] }
}

/**
 * Where a focused property's ends sit: what it links from in a column on the
 * left, what it links to on the right, both centred on the origin, so the
 * edges read in one direction like the property's own statement.
 *
 * @param {string[]} sources ids, in display order
 * @param {string[]} targets ids, in display order
 * @param {{ columnGap?: number, rowGap?: number }} [spacing]
 * @returns {Map<string, { x: number, y: number }>}
 */
export function propertyFocusPositions(sources, targets, { columnGap = 360, rowGap = 96 } = {}) {
  const positions = new Map()
  const column = (ids, x) => {
    const top = -((ids.length - 1) * rowGap) / 2
    ids.forEach((id, row) => positions.set(id, { x, y: top + row * rowGap }))
  }
  // A property linking a class to itself has no second column to face.
  column(sources, targets.length ? -columnGap / 2 : 0)
  column(targets, sources.length ? columnGap / 2 : 0)
  return positions
}

// ── Namespace-qualified arrival ─────────────────────────────────────────────
// A server never sees a URL fragment, so the w3id route for a hash namespace
// can only name the namespace, and the browser re-attaches the fragment it
// never sent. A bare `#Voice` is then ambiguous wherever two namespaces share a
// local name, and the BSC framework vocabulary shares one with every SSTIM term
// it replaced (ADR 0061): a bare name resolves into SSTIM first, so
// `.../framework/bsc/vocab#Voice` would select the deprecated `sstim:Voice`.
// Such a route therefore redirects to `?ns=<prefix>`, and this turns the bare
// fragment into `#<prefix>:Voice` before anything resolves it.
export const NAMESPACE_PARAM = 'ns'

/**
 * The arrival hash a namespace route means, and the query to keep.
 *
 * The parameter is always dropped from the returned query: once the hash names
 * its prefix the parameter has done its work, and left in the address it would
 * qualify the next bare hash the reader navigates to, as well as every link
 * they copy.
 *
 * @param {string} search `window.location.search`
 * @param {string} hash `window.location.hash`
 * @param {Record<string, string>} prefixes registered prefix to base IRI
 * @returns {{ hash: string, search: string }}
 */
export function qualifyArrivalHash(search, hash, prefixes) {
  const params = new URLSearchParams(search ?? '')
  const prefix = params.get(NAMESPACE_PARAM)
  if (prefix === null) return { hash: hash ?? '', search: search ?? '' }
  params.delete(NAMESPACE_PARAM)
  const query = params.toString()
  const kept = query ? `?${query}` : ''
  const local = (hash ?? '').replace(/^#/, '')
  // Only a registered prefix qualifies, and only a bare name needs it: a hash
  // that already names its prefix says more than the route could.
  if (!Object.hasOwn(prefixes, prefix) || !local || local.includes(':')) {
    return { hash: hash ?? '', search: kept }
  }
  return { hash: `#${prefix}:${local}`, search: kept }
}

/**
 * The `?zoom=` value for a live camera scale. Three decimals is finer than the
 * eye can tell apart and keeps the address bar readable.
 * @param {number} zoom
 * @returns {string}
 */
export function formatZoomParam(zoom) {
  return String(Number(Number(zoom).toFixed(3)))
}

// ── Arrival beacon ──────────────────────────────────────────────────────────
// Landing on `#node` selects and centres it, but in a canvas of hundreds of
// nodes a static selection ring reads as "some node is selected", not "this
// one". A short blink resolves that in the first second, before the reader has
// to hunt for it.
//
// The rate is a safety constraint, not a taste one: this is flashing visual
// content in an app whose whole subject is sensory stimulation. One cycle is
// 480 ms — 2.08 Hz, under the three-per-second general-safe ceiling that
// flashSafety.js models from WCAG 2.3.1 / Harding — and pulseRateHz() is
// asserted against FLASH_SAFE_MAX_HZ in the tests so a later tweak to the
// timings cannot quietly cross it.
export const PULSE_CYCLES = 4
export const PULSE_ON_MS = 260
export const PULSE_OFF_MS = 220

// How long the halo is held when it must not blink at all — reduced motion, or
// visual stimulation switched off in Settings. The cue still has to *locate*
// the node, so it is held steady rather than dropped.
export const PULSE_STEADY_MS = 1600

/** @returns {number} flashes per second of the arrival beacon */
export function pulseRateHz() {
  return 1000 / (PULSE_ON_MS + PULSE_OFF_MS)
}

/**
 * The blink as a list of scheduled class toggles, relative to arrival.
 * @param {{ steady?: boolean }} [options] `steady` for reduced motion / visual
 *   stimulation off: one hold, no flashing.
 * @returns {Array<{ at: number, on: boolean }>}
 */
export function pulseSchedule({ steady = false } = {}) {
  if (steady) return [{ at: 0, on: true }, { at: PULSE_STEADY_MS, on: false }]
  const steps = []
  let at = 0
  for (let cycle = 0; cycle < PULSE_CYCLES; cycle++) {
    steps.push({ at, on: true })
    at += PULSE_ON_MS
    steps.push({ at, on: false })
    at += PULSE_OFF_MS
  }
  return steps
}

/** Total duration of the beacon, for callers that need to know when it ends. */
export function pulseDurationMs({ steady = false } = {}) {
  const steps = pulseSchedule({ steady })
  return steps[steps.length - 1].at
}

// ── Neighbourhood depth ─────────────────────────────────────────────────────
// How far a folded view reaches. One hop is a node and what touches it. Two
// adds what touches those, which is the context a reader needs to judge where
// a proposed term sits: its parent's parent, the other members of its scheme.
export const DEPTH_PARAM = 'depth'
export const MAX_DEPTH = 2

// Past the first hop, a node with more connections than this is shown but not
// walked through. A class reached at hop one would otherwise bring every one
// of its instances with it, and two hops from a protocol would be the catalog.
export const HUB_LIMIT = 16

/**
 * The `?depth=` a link states, clamped to what the navigator draws, or null
 * when it states none (or nothing usable). Separate from parseViewParams so
 * that function's contract, which shared links already depend on, is unchanged.
 * @param {string} search `window.location.search`
 * @returns {number|null}
 */
export function parseDepthParam(search) {
  const raw = new URLSearchParams(search ?? '').get(DEPTH_PARAM)
  if (raw === null || raw.trim() === '') return null
  const depth = Number(raw)
  return Number.isInteger(depth) && depth >= 1 ? Math.min(depth, MAX_DEPTH) : null
}

/**
 * The nodes within `depth` hops of `seeds`.
 *
 * Walks only the edges `edgeVisible` admits, between nodes `nodeAllowed`
 * admits, so a fold never crosses a filter the reader set. At depth 1 with a
 * single seed this is exactly the neighbourhood the focus button has always
 * drawn. Seeds the caller does not allow are dropped rather than forced in.
 *
 * @param {Array<{ data?: object }>} elements graph elements
 * @param {Iterable<string>} seeds node ids to start from
 * @param {number} [depth]
 * @param {{ edgeVisible?: (data: object) => boolean,
 *           nodeAllowed?: (id: string) => boolean,
 *           hubLimit?: number }} [options]
 * @returns {Set<string>}
 */
export function neighbourhoodIds(elements, seeds, depth = 1, {
  edgeVisible = () => true,
  nodeAllowed = () => true,
  hubLimit = HUB_LIMIT,
} = {}) {
  const adjacency = new Map()
  const link = (from, to) => {
    if (!adjacency.has(from)) adjacency.set(from, new Set())
    adjacency.get(from).add(to)
  }
  for (const element of elements ?? []) {
    const data = element?.data
    if (!data?.source || !edgeVisible(data)) continue
    if (!nodeAllowed(data.source) || !nodeAllowed(data.target)) continue
    link(data.source, data.target)
    link(data.target, data.source)
  }

  const reached = new Set([...(seeds ?? [])].filter((id) => nodeAllowed(id)))
  let frontier = [...reached]
  for (let hop = 1; hop <= depth && frontier.length; hop += 1) {
    const next = []
    for (const id of frontier) {
      const around = adjacency.get(id)
      if (!around) continue
      // The seeds are walked from at hop one whatever their size: they are
      // what the reader asked about. A hub met on the way is not.
      if (hop > 1 && around.size > hubLimit) continue
      for (const other of around) {
        if (reached.has(other)) continue
        reached.add(other)
        next.push(other)
      }
    }
    frontier = next
  }
  return reached
}

// ── Room for edge labels in a fold ──────────────────────────────────────────
// An edge's label sits midway along the edge, between the outlines of the two
// nodes it joins. The force layout keeps no promise about that gap, and in a
// small fold of large nodes it can come out shorter than the label, which the
// nodes then cover ("elated" for "related"). Spreading the fold evenly about
// its centre keeps its shape and gives each labelled edge its room.

/** Width an edge label (9 px) takes per character, and its halo and margin. */
export const EDGE_LABEL_CHAR_PX = 5.5
export const EDGE_LABEL_ROOM_PX = 16

/** Two nodes laid almost on top of each other must not blow the fold up. */
export const MAX_LABEL_ROOM_SCALE = 4

/**
 * The factor, at least 1, to spread node positions by, about their centre,
 * so that every labelled edge has room for its label between the outlines it
 * joins. Scaling positions leaves node sizes and edge directions as they are,
 * so each gap grows by exactly the factor's share of its edge.
 *
 * @param {Array<{ from: { x: number, y: number, halfWidth: number, halfHeight: number },
 *                 to: { x: number, y: number, halfWidth: number, halfHeight: number },
 *                 label?: string }>} edges positions and half sizes of the
 *   two ends, and the label as drawn ('' when none is)
 * @returns {number}
 */
export function labelRoomScale(edges) {
  let scale = 1
  for (const { from, to, label } of edges ?? []) {
    if (!label) continue
    const dx = to.x - from.x
    const dy = to.y - from.y
    const distance = Math.hypot(dx, dy)
    if (!distance) continue
    // From a node's centre to its outline along the edge, for its box.
    const reach = ({ halfWidth, halfHeight }) => Math.min(
      dx ? (halfWidth * distance) / Math.abs(dx) : Infinity,
      dy ? (halfHeight * distance) / Math.abs(dy) : Infinity)
    const needed = reach(from) + reach(to) + label.length * EDGE_LABEL_CHAR_PX + EDGE_LABEL_ROOM_PX
    scale = Math.max(scale, needed / distance)
  }
  return Math.min(scale, MAX_LABEL_ROOM_SCALE)
}

export { FLASH_SAFE_MAX_HZ }
