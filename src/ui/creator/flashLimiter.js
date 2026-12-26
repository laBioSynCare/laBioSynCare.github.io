// The last gate between the visual tracks' values and the screen.
//
// A flash is a pair of opposing changes in light (WCAG 2.3.1; Harding / ITU-R
// BT.1702), and no spot may flash more than three times in a second without the
// author's consent. A cap on one parameter cannot promise that: a control track
// can drive opacity, hue, size or position just as fast, two of them can take
// turns, and several slow tracks add up. So this works out the light at a set of
// spots, for each track by itself (its card) and for all of them together (the
// mix), and holds a track's last drawn values when a spot would change once too
// often.
//
// The picture it computes is a rough one, in the proportions of the Studio's
// styles: `trackLayers` must follow them when a visual type changes its looks. A
// 3-D scene is worked out twice, as a solid box and with what is inside it
// (sceneLight.js), and either picture can hold it.
//
// Pure: no DOM, no stores, no clock of its own. The caller passes the time of
// the frame, which is the display's: this counts what an eye sees in a second of
// real time, also while the engine's clock stands still or catches up. It places
// nothing in time.

import { FLASH_SAFE_MAX_HZ } from '../safety/flashSafety.js'
import { RIPPLE_RINGS, SPIRAL_SECTORS } from './patchFrame.js'
import { sceneFitScale, scenePoints } from '../field/scene/sceneGeom.js'
import { depthSizeScale, spatialSourceToScene } from './spatialScene.js'
import { COLOR_FIELD_TRACK_TYPE, isSpatialVisualTrackType } from './visualTrackModel.js'
import { BLEND, hexColour, hueColour, luminance, toLight, toScreen } from './light.js'
import { CELLS, CELL_COLUMNS, CELL_ROWS, paintScenes, placeScenes } from './sceneLight.js'

// WCAG counts a change in relative luminance from 0.1, and only when the darker
// side is below 0.8. The picture below is a rough one, so count from less, and on
// any ground.
export const FLASH_SWING = 0.04
// Saturated red has a limit of its own: a change of 20 in (R - G - B) x 320 (WCAG
// 2.0, after Harding and Binnie). Weighted so that FLASH_SWING is the same part of
// it. WCAG 2.1 and 2.2 name a distance between colours instead (ISO 9241-391);
// whatever that counts, this or the light does too, unless both colours are
// darker than 5 % of full light.
const RED_WEIGHT = 0.1 / (20 / 320)

// Two changes make a flash, so an eighth change in a second would close a fourth
// one. That is the limit, and it never gives way.
const MAX_CHANGES = 2 * FLASH_SAFE_MAX_HZ + 1
// By itself it would let a fast track flash three times at once and then stand
// still. So a picture that reaches it is paced from then on: a change waits a
// third of a second after the one before the last. Two may be close together:
// that is a short pulse. A picture that never reaches the limit is left alone.
const FLASH_SEC = 1 / FLASH_SAFE_MAX_HZ
const PACED_FOR_SEC = 2
// Frames fall a little before or after the ideal moment. One frame of tolerance
// keeps an exact 3 Hz steady.
const MAX_TOLERANCE_SEC = 0.02

// A change that waits less than this is late, not lost: no reason for a notice.
const NOTICE_AFTER_SEC = FLASH_SEC / 2
// A notice stays up for a while, so that it cannot flicker either. Nor do the
// numbers on it: each is the highest count of that while.
const NOTICE_FOR_SEC = 2

/** Every live value that changes what a visual track looks like. */
export const DRAWN_KEYS = [
  'opacity', 'hue', 'scale', 'sides', 'x', 'y', 'z', 'spatialScale',
  '__blinkOn', '__oscVal', '__ringPhase', '__turns',
]

// ── The picture ─────────────────────────────────────────────────────────────
// The stage is two units high. A spot is SPOT wide, less than the
// smallest area on which flashing matters, and its light is the average over it.

const SPOT = 0.35
const SPACING = 0.3 // so that nothing moves unseen between two spots
const SPOTS = [[0, 0]]
// Around the middle, where a Spiral shows each of these another part of its turn.
for (let part = 0; part < 1; part += 1 / 8) {
  const angle = (2 * Math.PI * part) / SPIRAL_SECTORS
  SPOTS.push([0.3 * Math.cos(angle), 0.3 * Math.sin(angle)])
}
const ROWS = 7
const COLUMNS = 16
const GRID = SPOTS.length
for (let column = 0; column < COLUMNS; column += 1) {
  for (let row = 0; row < ROWS; row += 1) SPOTS.push([(column - 7.5) * SPACING, (row - 3) * SPACING])
}
// Neighbours that take turns make a larger area flash, so blocks of spots count
// too: four spots, or three rows with the middle one twice. A block is about the
// area from which WCAG counts, a quarter of 341 by 256 pixels; a spot is less.
const BLOCKS = []
for (let column = 0; column < COLUMNS - 1; column += 1) {
  for (let row = 0; row < ROWS - 1; row += 1) {
    const at = GRID + column * ROWS + row
    BLOCKS.push([0, 1])
    if (row > 0) BLOCKS.push([-1, 0, 0, 1])
    for (const block of BLOCKS.slice(row > 0 ? -2 : -1)) {
      block.push(...block.map((step) => step + ROWS))
      for (let i = 0; i < block.length; i += 1) block[i] += at
    }
  }
}
for (const [index, [x, y]] of SPOTS.entries()) {
  SPOTS[index] = { x, y, r: Math.hypot(x, y), turn: Math.atan2(y, x) / (2 * Math.PI) }
}
// Its usual shape, and half its height in pixels when it opens.
const STAGE_WIDTH = 3.2
const HALF_HEIGHT_PX = 256
// One pixel of a card's preview, which the mix shows seven times larger.
const PX = 7 / HALF_HEIGHT_PX
// The same two sizes, four cells and sixteen, for the picture with the insides.
const CELL_AREAS = [2, 4].flatMap((side) => {
  const areas = []
  for (let row = 0; row + side <= CELL_ROWS; row += 1) {
    for (let column = 0; column + side <= CELL_COLUMNS; column += 1) {
      areas.push(Array.from({ length: side * side }, (_, i) => (
        (row + Math.floor(i / side)) * CELL_COLUMNS + column + (i % side)
      )))
    }
  }
  return areas
})
// In the stereo modes depth moves a scene one way for one eye and the other way
// for the other; a card shows it flat.
const EYES = { flat: [0], stereo: [0, 1, -1] }

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const fract = (value) => value - Math.floor(value)

function finite(value, fallback) {
  const n = Number(value)
  return value != null && Number.isFinite(n) ? n : fallback
}

/**
 * How much of a spot lies inside an edge that is `inside` away from it, for a
 * shape whose half width is `half` (it may be smaller than the spot).
 */
const covered = (inside, half) => clamp(inside / SPOT + 0.5, 0, 1) * Math.min(1, (2 * half) / SPOT)
const round = (radius, r) => covered(radius - r, radius) * Math.min(1, (2 * radius) / SPOT)
/** How much of a spot a line covers that passes `away` from its middle. */
const lined = (away, width) => Math.min(1, width / SPOT) * clamp(1.5 - Math.abs(away) / SPOT * 1.5, 0, 1)

const isScene = (track) => isSpatialVisualTrackType(track.trackType)

const boundsOf = new WeakMap()
/** The box around the source of a scene, and its largest radius seen from above. */
function sceneBounds(track) {
  const scene = spatialSourceToScene(track.trackType, track.config)
  let bounds = boundsOf.get(scene)
  if (!bounds) {
    const points = scenePoints(scene)
    const reach = (axis) => points.reduce(
      ([low, high], point) => [Math.min(low, point[axis]), Math.max(high, point[axis])],
      [Infinity, -Infinity],
    )
    bounds = points.length
      ? { x: reach('x'), y: reach('y'), z: reach('z'), r: Math.max(...points.map(({ x, z }) => Math.hypot(x, z))) }
      : { x: [-1, 1], y: [-1, 1], z: [0, 0], r: 1 }
    boundsOf.set(scene, bounds)
  }
  return bounds
}

function readValue(track, live, name, fallback) {
  return finite(live[name], finite(track.params?.[name]?.value, fallback))
}

const sceneSize = (track, live) => (
  Math.max(0.01, readValue(track, live, 'spatialScale', 1))
    * depthSizeScale(readValue(track, live, 'z', 0), track.depthAffectsScale === true)
)

/** What sceneLight.js needs to know about one scene. */
const sceneOf = (track, live, setup) => ({
  scene: spatialSourceToScene(track.trackType, track.config),
  size: sceneSize(track, live),
  x: readValue(track, live, 'x', 0),
  y: readValue(track, live, 'y', 0),
  z: readValue(track, live, 'z', 0),
  turns: finite(live.__turns, 0),
  opacity: clamp(readValue(track, live, 'opacity', 1), 0, 1),
  blend: track.blend,
  setup,
})

/**
 * The stage fits itself to the scenes on it, wherever they were moved to, so one
 * scene that grows makes the others smaller and changes nothing when alone.
 */
function fitStage(drawn, zoom) {
  const extent = { maxR: 0, minY: Infinity, maxY: -Infinity }
  for (const { track, live } of drawn) {
    if (!isScene(track)) continue
    const bounds = sceneBounds(track)
    const size = sceneSize(track, live)
    extent.maxR = Math.max(extent.maxR, bounds.r * size)
    extent.minY = Math.min(extent.minY, bounds.y[0] * size)
    extent.maxY = Math.max(extent.maxY, bounds.y[1] * size)
  }
  if (!(extent.maxY > extent.minY)) return null
  // sceneFitScale works in pixels and takes no side below one.
  const scale = sceneFitScale(STAGE_WIDTH * HALF_HEIGHT_PX, 2 * HALF_HEIGHT_PX, extent, zoom) / HALF_HEIGHT_PX
  return { scale, middle: (extent.minY + extent.maxY) / 2 }
}

/**
 * What a track paints, as layers: a colour, an opacity, and how much of a spot
 * the layer covers.
 */
function trackLayers(track, live, { bright, fit, depthShift, yaw }) {
  const value = (name, fallback) => readValue(track, live, name, fallback)
  const type = track.trackType
  const opacity = clamp(value('opacity', 1), 0, 1)

  if (type === COLOR_FIELD_TRACK_TYPE) {
    const config = track.config ?? {}
    const off = config.blinkEnabled === true && finite(live.__blinkOn, 1) <= 0
    const colour = hexColour(off ? config.offColor : config.color, off ? [0, 0, 0] : [1, 1, 1])
    return [{ colour, alpha: opacity, cover: () => 1 }]
  }

  if (isScene(track)) {
    const bounds = sceneBounds(track)
    const modelSize = sceneSize(track, live)
    const size = modelSize * fit.scale
    const turned = 2 * Math.PI * finite(live.__turns, 0) + yaw
    const cos = Math.cos(turned)
    const sin = Math.sin(turned)
    // Seen by one eye, the far side of a scene shifts against the near one.
    const placed = {}
    for (const eye of EYES.stereo) {
      const lean = eye * depthShift
      const edges = bounds.x.flatMap((px) => bounds.z.map((pz) => (
        size * (px * cos + pz * sin) + lean * modelSize * (pz * cos - px * sin)
      )))
      const [left, right] = [Math.min(...edges), Math.max(...edges)]
      placed[eye] = {
        x: value('x', 0) * fit.scale + lean * value('z', 0) + (left + right) / 2,
        wide: (right - left) / 2,
      }
    }
    const high = (size * (bounds.y[1] - bounds.y[0])) / 2
    const y = (value('y', 0) - fit.middle) * fit.scale + (size * (bounds.y[0] + bounds.y[1])) / 2
    return [{
      // Its own colours are many. Take the one that stands out most.
      colour: bright ? [0, 0, 0] : [1, 1, 1],
      alpha: opacity,
      cover: (spot, eye) => covered(placed[eye].wide - Math.abs(spot.x - placed[eye].x), placed[eye].wide)
        * covered(high - Math.abs(spot.y - y), high),
    }]
  }

  const colour = hueColour(value('hue', 200))
  const scale = value('scale', 1)
  const osc = clamp(finite(live.__oscVal, 0), 0, 1)
  const turns = finite(live.__turns, 0)
  const disc = (radius, alpha) => ({ colour, alpha, cover: ({ r }) => round(radius * PX, r) })
  const ring = (radius, width, alpha) => ({ colour, alpha, cover: ({ r }) => lined(radius * PX - r, width * PX) })
  const aura = { colour, alpha: 0.52 * opacity, cover: ({ r }) => clamp(1 - r / (40 * PX), 0, 1) }

  if (type === 'Blink') return [aura, disc(21, opacity * finite(live.__blinkOn, 1))]
  if (type === 'Oscillate') {
    return [aura, disc(23 * (0.55 + 0.6 * osc * scale), opacity * (0.45 + 0.55 * osc))]
  }
  if (type === 'Pacer') {
    const grown = 0.4 + 0.5 * osc * scale
    return [ring(20 * grown, 2 * grown, opacity * (0.3 + 0.5 * osc)), disc(13 * grown, opacity)]
  }
  if (type === 'Ripple') {
    return Array.from({ length: RIPPLE_RINGS }, (_, index) => {
      const age = fract(finite(live.__ringPhase, 0) + index / RIPPLE_RINGS)
      const grown = 0.15 + 0.85 * age
      return ring(28 * grown, 2 * grown, 0.77 * opacity * (1 - age))
    })
  }
  if (type === 'Spiral') {
    return [{
      colour,
      alpha: 0.95 * opacity,
      cover: ({ r, turn }) => round(19 * scale * PX, r) * (0.5 + 0.5 * Math.cos(2 * Math.PI * SPIRAL_SECTORS * (turn - turns))),
    }]
  }

  // The rest are polygons: two in a Mandala, one with an aura otherwise.
  const sides = Math.round(clamp(value('sides', 6), 3, 12))
  const edge = ({ r, turn }, from) => (
    16 * scale * PX * Math.cos(Math.PI / sides)
      / Math.cos((2 * Math.PI / sides) * (fract((turn - turns - from) * sides) - 0.5)) - r
  )
  const polygon = (fill, stroke, from = 0) => [
    { colour, alpha: fill, cover: (spot) => covered(edge(spot, from), 16 * scale * PX) * Math.min(1, (32 * scale * PX) / SPOT) },
    { colour, alpha: stroke, cover: (spot) => lined(edge(spot, from), 1.8 * scale * PX) },
  ]
  return type === 'Mandala'
    ? [...polygon(0.22 * opacity, 0.9 * opacity), ...polygon(0.15 * opacity, 0.63 * opacity, 1 / 12)]
    : [aura, ...polygon(0.28, 0.9)]
}

/** Light and red at every spot and block, over each ground: what one picture shows. */
function look(painted, grounds, eyes) {
  // One stage composes all the scenes, by depth.
  const scenes = painted.filter(({ scene }) => scene).map(({ scene }) => scene)
  const placed = scenes.length ? placeScenes(scenes, scenes[0].setup) : null
  const areas = SPOTS.length + BLOCKS.length + (placed ? CELL_AREAS.length : 0)
  const signals = new Float64Array(2 * grounds.length * eyes.length * areas)
  const rgb = [0, 0, 0]
  let at = 0
  for (const ground of grounds) {
    for (const eye of eyes) {
      const first = at
      for (const spot of SPOTS) {
        for (let i = 0; i < 3; i += 1) rgb[i] = ground[i]
        for (const { layers, blend } of painted) {
          for (const { colour, alpha, cover } of layers) {
            const share = alpha > 0 ? cover(spot, eye) : 0
            if (!(share > 0)) continue
            for (let i = 0; i < 3; i += 1) {
              const under = rgb[i]
              const over = under + (blend(under, colour[i]) - under) * alpha
              rgb[i] = share >= 1 ? over : toScreen(toLight(under) + (toLight(over) - toLight(under)) * share)
            }
          }
        }
        const r = toLight(rgb[0])
        const g = toLight(rgb[1])
        const b = toLight(rgb[2])
        signals[at] = 0.2126 * r + 0.7152 * g + 0.0722 * b
        signals[at + 1] = Math.max(0, r - g - b) * RED_WEIGHT
        at += 2
      }
      for (const block of BLOCKS) {
        for (const spot of block) {
          signals[at] += signals[first + 2 * spot] / block.length
          signals[at + 1] += signals[first + 2 * spot + 1] / block.length
        }
        at += 2
      }
      if (placed) at = lookInside(painted, placed, eye * scenes[0].setup.depthShift, ground, eye, signals, at)
    }
  }
  return signals
}

/** The same with the insides of the scenes, written into `signals` from `at` on. */
function lookInside(painted, placed, lean, ground, eye, signals, at) {
  const cells = new Float64Array(3 * CELLS.length)
  for (let i = 0; i < cells.length; i += 1) cells[i] = toLight(ground[i % 3])
  let scenesDrawn = false
  for (const { layers, blend, scene } of painted) {
    if (scene) {
      if (!scenesDrawn) paintScenes(cells, placed, lean)
      scenesDrawn = true
      continue
    }
    for (const { colour, alpha, cover } of layers) {
      if (!(alpha > 0)) continue
      for (let cell = 0; cell < CELLS.length; cell += 1) {
        const share = cover(CELLS[cell], eye)
        if (!(share > 0)) continue
        for (let i = 0; i < 3; i += 1) {
          const under = toScreen(cells[3 * cell + i])
          const over = under + (blend(under, colour[i]) - under) * alpha
          cells[3 * cell + i] += (toLight(over) - cells[3 * cell + i]) * share
        }
      }
    }
  }
  for (const area of CELL_AREAS) {
    let [r, g, b] = [0, 0, 0]
    for (const cell of area) {
      r += cells[3 * cell]
      g += cells[3 * cell + 1]
      b += cells[3 * cell + 2]
    }
    signals[at] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / area.length
    signals[at + 1] = (Math.max(0, r - g - b) * RED_WEIGHT) / area.length
    at += 2
  }
  return at
}

// ── The count ───────────────────────────────────────────────────────────────

/** Follows one picture: which spots turned, when, and whether they may again. */
function createWatch(first) {
  const spots = Array.from(first, (extreme) => ({ extreme, direction: 0, times: [], next: [0, 0] }))
  let pacedUntil = -1

  const turns = (spot, signal) => {
    const move = signal - spot.extreme
    return spot.direction === 0 ? Math.abs(move) >= FLASH_SWING : -move * spot.direction >= FLASH_SWING
  }

  return {
    /** How many spots would change once too often. */
    tooMany(signals, now, tolerance, accepted) {
      const paced = !accepted && now < pacedUntil
      let count = 0
      for (let i = 0; i < signals.length; i += 1) {
        const spot = spots[i]
        if (!turns(spot, signals[i])) continue
        const { times } = spot
        const full = times.length >= MAX_CHANGES && now - times[times.length - MAX_CHANGES] < 1
        if (full || (paced && now < spot.next[0] - tolerance)) count += 1
      }
      if (count > 0) pacedUntil = now + PACED_FOR_SEC
      return count
    },
    /** Take this picture as drawn. Returns how many spots changed. */
    draw(signals, now) {
      let changed = 0
      for (let i = 0; i < signals.length; i += 1) {
        const spot = spots[i]
        const move = signals[i] - spot.extreme
        if (turns(spot, signals[i])) {
          changed += 1
          spot.direction = Math.sign(move)
          spot.extreme = signals[i]
          spot.next = [spot.next[1], Math.max(now, spot.next[0]) + FLASH_SEC]
          spot.times.push(now)
          // The limit needs the last seven, and the notice all of one second.
          while (spot.times.length > MAX_CHANGES && now - spot.times[0] >= 1) spot.times.shift()
        } else if (move * spot.direction > 0) {
          spot.extreme = signals[i]
        }
      }
      return changed
    },
    /** The most flashes any spot showed in the last second. */
    flashes(now) {
      let most = 0
      for (const { times } of spots) {
        let recent = times.length
        while (recent > most && now - times[times.length - recent] >= 1) recent -= 1
        if (recent > most) most = recent
      }
      return Math.floor(most / 2)
    },
  }
}

/** Keeps the highest of the numbers it is given, until it is NOTICE_FOR_SEC old. */
function createPeak() {
  let peak = 0
  let until = -1
  return (value, now) => {
    if (value >= peak || now > until) {
      peak = value
      until = now + NOTICE_FOR_SEC
    }
    return peak
  }
}

/** Tracks in the order the mix paints them: the shared stage is one layer. */
function mixOrder(tracks) {
  const onStage = (track) => track.trackType === COLOR_FIELD_TRACK_TYPE || isScene(track)
  const shown = tracks.filter((track) => track.enabled !== false)
  const first = shown.findIndex(onStage)
  if (first < 0) return shown
  const rest = shown.slice(first).filter((track) => !onStage(track))
  return [...shown.slice(0, first), ...shown.slice(first).filter(onStage), ...rest]
}

/**
 * One limiter for one stage. `step()` runs once a frame, after modulation, and
 * writes held values back into `liveValues`, which is what gets drawn.
 */
export function createFlashLimiter() {
  let lastTime = null
  let mix = null
  let mixKey = null
  let mixSignals = null
  const mixPeak = createPeak()
  const states = new Map()

  /**
   * @param {Array<object>} tracks  a track that patchFrame.js slowed carries the
   *   rate it asked for in its live `__flashHz`
   * @param {Record<string, object>} liveValues
   * @param {{ time: number, sceneTime?: number, stage?: object, accepted?: boolean }} frame
   *   the frame's time in seconds, the time the stage turns its camera by, and
   *   the draft's `visualStage`; with `accepted`, nothing is held and the notices
   *   still come
   * @returns {Map<string, { askedHz: number|null, drawnHz: number, mixHz: number }>}
   *   the tracks to put a notice on, with the rate they asked for if it is one,
   *   and the most flashes a spot showed in one second, on their card and in the
   *   mix (0 where there is no mix)
   */
  function step(tracks, liveValues, { time, sceneTime, stage = {}, accepted = false }) {
    const now = Math.max(lastTime ?? 0, finite(time, lastTime ?? 0))
    const tolerance = Math.min(MAX_TOLERANCE_SEC, now - (lastTime ?? now))
    lastTime = now

    const black = [0, 0, 0]
    const background = stage.backgroundColor
    const ground = hexColour(background, black)
    const bright = luminance(ground) > 0.18
    const grounds = luminance(ground) > 0.02 ? [black, ground] : [black]
    const eyes = (stage.presentationMode ?? 'mono') === 'mono' ? EYES.flat : EYES.stereo
    const depthShift = finite(stage.depthScalePx, 60) / 2 / HALF_HEIGHT_PX
    // The camera may turn by itself, on the shared stage only. It is slow (six
    // seconds or more) and never held, but it adds to what the scenes do.
    const yaw = (finite(stage.camera?.yawDeg, 0) * Math.PI) / 180
    const turning = stage.camera?.autoRotate === true && tracks.some(isScene)
    const cameraYaw = turning
      ? yaw + (2 * Math.PI * finite(sceneTime, 0)) / Math.max(1, finite(stage.camera.autoRotateSec, 24))
      : yaw
    const depthColor = stage.depthColor
    const strokeWidth = finite(stage.strokeWidth, 1)
    const paint = (drawn, zoom, yaw) => {
      const setup = { bright, depthShift, yaw, depthColor, strokeWidth, fit: fitStage(drawn, zoom) }
      return drawn.map(({ track, live }) => ({
        layers: trackLayers(track, live, setup),
        scene: isScene(track) ? sceneOf(track, live, setup) : null,
        blend: BLEND[isScene(track) ? 'normal' : track.blend]
          ?? (track.trackType === COLOR_FIELD_TRACK_TYPE ? BLEND.normal : BLEND.screen),
      }))
    }

    // A different set of tracks or another ground is another picture.
    const setting = `${grounds.length}/${eyes.length}/${background}`
    const view = JSON.stringify([yaw, depthColor, strokeWidth])
    const order = mixOrder(tracks)
    const key = `${setting}/${order.map((track) => `${track.id}:${track.trackType}`).join()}`

    // 1. Each track by itself.
    const entries = new Map()
    let moved = false
    for (const track of tracks) {
      const live = liveValues[track.id] ?? (liveValues[track.id] = {})
      let state = states.get(track.id)
      // Most tracks stand still most of the time: then nothing is worked out.
      const looks = `${setting}/${view}/${track.trackType}/${track.blend}/${JSON.stringify(track.config)}/${DRAWN_KEYS.map((name) => live[name]).join()}`
      const still = state?.looks === looks
      const signals = still ? state.signals : look(paint([{ track, live }], 1, yaw), grounds, EYES.flat)
      if (!still) moved = true
      if (!state || state.setting !== setting) {
        state = {
          ...(state ?? { waitingSince: null, noticeUntil: -1, askedHz: null, peak: createPeak() }),
          setting, watch: createWatch(signals), drawn: snapshot(live), signals, looks,
        }
        states.set(track.id, state)
      }
      const held = state.watch.tooMany(signals, now, tolerance, accepted) > 0
      entries.set(track.id, { track, live, state, signals, looks, held })
    }

    // 2. All of them together, holding as few as it takes.
    const zoom = finite(stage.zoom, 1)
    const mixed = () => look(paint(order.map((track) => {
      const { held, state, live } = entries.get(track.id)
      return { track, live: held && !accepted ? state.drawn : live }
    }), zoom, cameraYaw), grounds, eyes)
    // A track alone looks the same in the mix as on its card.
    const alone = tracks.length === 1 && eyes === EYES.flat && zoom === 1 && !turning
    if (alone) mix = null
    if (key !== mixKey || !mix || turning) moved = true
    let together = null
    if (!alone) {
      together = moved ? mixed() : mixSignals
      if (key !== mixKey || !mix) mix = createWatch(together)
    }
    mixKey = key
    let excess = mix ? mix.tooMany(together, now, tolerance, accepted) : 0
    if (excess > 0 && accepted) for (const { id } of order) entries.get(id).held = true
    while (excess > 0 && !accepted) {
      const free = order.map(({ id }) => entries.get(id)).filter((entry) => !entry.held)
      if (!free.length) break
      let best = null
      for (const entry of free) {
        entry.held = true
        const signals = mixed()
        entry.held = false
        // Prefer the track that is already waiting, so that they do not alternate.
        const left = mix.tooMany(signals, now, tolerance, accepted) - (entry.state.waitingSince != null ? 0.5 : 0)
        if (!best || left < best.left) best = { entry, signals, left }
      }
      best.entry.held = true
      together = best.signals
      excess = Math.ceil(best.left)
    }
    const mixChanged = mix ? mix.draw(together, now) : 0
    mixSignals = together

    // 3. Draw or hold.
    const notices = new Map()
    for (const { live, state, signals, looks, held, track } of entries.values()) {
      const wasWaiting = state.waitingSince != null
      const changed = held && !accepted ? 0 : state.watch.draw(signals, now)
      if (held) state.waitingSince ??= now
      else state.waitingSince = null
      const askedHz = finite(live.__flashHz, null)
      if (askedHz != null) state.askedHz = askedHz
      // Waited long enough to matter, or the change came and went unseen.
      const late = held && (accepted || now - state.waitingSince >= NOTICE_AFTER_SEC)
      const lost = wasWaiting && !held && !changed && !mixChanged
      if (askedHz != null || late || lost) state.noticeUntil = now + NOTICE_FOR_SEC
      if (now > state.noticeUntil) state.askedHz = null
      else notices.set(track.id, { askedHz: state.askedHz, drawnHz: state.peak(state.watch.flashes(now), now), mixHz: 0 })

      if (held && !accepted) {
        for (const name of DRAWN_KEYS) {
          if (state.drawn[name] != null) live[name] = state.drawn[name]
          else if (live[name] != null) delete live[name]
        }
        continue
      }
      state.drawn = snapshot(live)
      Object.assign(state, { signals, looks })
    }

    for (const id of states.keys()) if (!entries.has(id)) states.delete(id)
    if (mix && notices.size) {
      const mixHz = mixPeak(mix.flashes(now), now)
      for (const notice of notices.values()) notice.mixHz = mixHz
    }
    return notices
  }

  return { step }
}

function snapshot(live) {
  const drawn = {}
  for (const name of DRAWN_KEYS) if (live[name] != null) drawn[name] = live[name]
  return drawn
}
