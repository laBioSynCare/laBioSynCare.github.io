// What the flash limiter's tests share: the Studio's frame loop without the
// Studio, two pictures of what an eye sees, and patches made to flash. Not a test
// file, and imported by nothing else.

import { controlStateFor } from './patchFrame.js'
import { createVisualFrame } from './visualFrame.js'
import { evalParamValue } from './modulation.js'
import {
  VISUAL_PARAM_RANGE,
  createLfoTrack,
  createMod,
  createPermutationTrack,
  createSinusoidTrack,
  createVisualTrack,
  visualParamNames,
} from './presetDraft.js'
import {
  depthTint, disparity, project, rotatedSceneBounds, sceneExtent, sceneFitScale, scenePoints,
} from '../field/scene/sceneGeom.js'
import { composeSpatialTrackScenes, spatialSourceToScene, transformSpatialScene } from './spatialScene.js'
import { isSpatialVisualTrackType } from './visualTrackModel.js'

// ── The Studio's frame loop, without the Studio ─────────────────────────────

export function run(tracks, controls, { seconds = 4, fps = 60, accepted = false, startAt = 0, jitter = 0, stage } = {}) {
  const frame = createVisualFrame()
  const live = {}
  const frames = []
  let last = null
  let noticed = false
  for (let i = 0; i < seconds * fps; i += 1) {
    const time = i / fps + jitter * Math.sin(i * 12.9898) / fps
    const now = startAt + time
    const controlValues = new Map(controls.map((c) => [c.id, controlStateFor(c, { now }).value]))
    for (const track of tracks) {
      live[track.id] ??= {}
      for (const name of visualParamNames(track.trackType)) {
        if (!track.params[name]) continue
        live[track.id][name] = evalParamValue(track.params[name], { name, ranges: VISUAL_PARAM_RANGE, controlValues })
      }
    }
    frame.step(tracks, live, {
      dt: last == null ? 0 : Math.max(0, now - last), sceneTime: now, frameTime: time, stage, flashAccepted: accepted,
    })
    last = now
    noticed ||= tracks.some((track) => live[track.id].__flashNotice)
    frames.push({ time, live: Object.fromEntries(tracks.map(({ id }) => [id, { ...live[id] }])) })
  }
  return { frames, noticed }
}

// ── What an eye sees ────────────────────────────────────────────────────────
// Written from the Studio's styles, in the pixels of a card's preview, and not
// from the limiter, so that the two can disagree. An eye takes in a square of 21
// pixels. The mix shows it seven times larger, 148 pixels wide: the area from
// which WCAG 2.3.1 counts a flash (a quarter of 341 by 256 pixels).

// The sRGB curve, from a table: a run needs millions of these.
const LIGHT = Float64Array.from({ length: 4097 }, (_, i) => (
  i / 4096 <= 0.04045 ? i / 4096 / 12.92 : ((i / 4096 + 0.055) / 1.055) ** 2.4
))
const toLight = (v) => LIGHT[Math.round(Math.min(1, Math.max(0, v)) * 4096)]
// The stage as it opens, in the same pixels.
const STAGE = { width: 119, height: 73 }
const EYES = [[2, 1], [13, 4], [27, -3], [1, 25], [48, 22], [-41, 5], [47, -20]]
const PIXEL = 5.25
const PIXELS = [-1.5, -0.5, 0.5, 1.5].flatMap((dx) => [-1.5, -0.5, 0.5, 1.5].map((dy) => [dx * PIXEL, dy * PIXEL]))
// The part of a pixel inside an edge, as the opacity that gives that much light.
const within = (distance) => Math.min(1, Math.max(0, distance / PIXEL + 0.5)) ** (1 / 2.4)

function hslToRgb(hue) {
  const chroma = 0.7
  const part = hue / 60
  const middle = chroma * (1 - Math.abs((part % 2) - 1))
  const [r, g, b] = [
    [chroma, middle, 0], [middle, chroma, 0], [0, chroma, middle],
    [0, middle, chroma], [middle, 0, chroma], [chroma, 0, middle],
  ][Math.floor(part) % 6]
  return [r + 0.27, g + 0.27, b + 0.27]
}

/** How opaque a track is at one pixel. */
function opacityAt(track, live, x, y) {
  const { opacity = 1, scale = 1 } = live
  const r = Math.hypot(x, y)
  const angle = Math.atan2(y, x)
  switch (track.trackType) {
    case 'ColorField': return opacity
    case 'Blink': return opacity * live.__blinkOn * within(21 - r)
    case 'Oscillate':
      return opacity * (0.45 + 0.55 * live.__oscVal) * within(23 * (0.55 + live.__oscVal * scale * 0.6) - r)
    case 'Pacer': return opacity * within(13 * (0.4 + live.__oscVal * scale * 0.5) - r)
    case 'Ripple': {
      let most = 0
      for (let ring = 0; ring < 3; ring += 1) {
        const age = (live.__ringPhase + ring / 3) % 1
        const width = 2 * (0.15 + 0.85 * age)
        const near = within(width / 2 - Math.abs(r - 28 * (0.15 + 0.85 * age))) * Math.min(1, width / PIXEL)
        most = Math.max(most, near * opacity * 0.76 * (1 - age))
      }
      return most
    }
    case 'Spiral': {
      // Ten sectors, with edges as soft as a pixel of this picture.
      const edge = Math.sin(10 * (angle - live.__turns * 2 * Math.PI)) * Math.max(1, r / 7)
      return 0.95 * opacity * within(19 * scale - r) * Math.min(1, Math.max(0, 0.5 + 0.5 * edge))
    }
    case 'Geometry': case 'Particles': case 'Gradient': case 'Mandala': {
      const slice = (2 * Math.PI) / Math.round(live.sides)
      const turned = angle - live.__turns * 2 * Math.PI
      const inSlice = ((turned % slice) + slice) % slice - slice / 2
      const inside = 15 * scale * Math.cos(slice / 2) - r * Math.cos(inSlice)
      const fill = (track.trackType === 'Mandala' ? 0.22 * opacity : 0.28) * within(inside)
      const line = 0.9 * within(0.9 * scale - Math.abs(inside)) * Math.min(1, (1.8 * scale) / PIXEL)
      return Math.max(fill, line * (track.trackType === 'Mandala' ? opacity : 1))
    }
    default: return opacity * within(live.box.right - x) * within(x - live.box.left)
      * within(live.box.bottom - y) * within(y - live.box.top)
  }
}

/** Where the scenes of one picture land, by the stage's own projection code. */
function placeScenes(tracks, live, stage) {
  const scenes = tracks.filter((track) => isSpatialVisualTrackType(track.trackType)).map((track) => {
    const values = live[track.id]
    const corners = cornersOf(track)
    return { values, scene: transformSpatialScene(corners, { ...values, turns: values.__turns }) }
  })
  if (!scenes.length) return
  const dots = scenes.flatMap(({ scene }) => scene.dots)
  const extent = sceneExtent({ dots })
  const scale = sceneFitScale(STAGE.width, STAGE.height, extent)
  const eye = !stage?.presentationMode || stage.presentationMode === 'mono' ? 0 : 1
  const theta = ((stage?.camera?.yawDeg ?? 0) * Math.PI) / 180
  for (const { values, scene } of scenes) {
    const at = scene.dots.map((dot) => project(dot, { scale, theta, cy: (scale * (extent.minY + extent.maxY)) / 2 }))
    const xs = at.map(({ sx, z }) => sx + (eye * disparity(z, 60 / 7)) / 2)
    const ys = at.map(({ sy }) => sy)
    values.box = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
  }
}

const corners = new Map()
function cornersOf(track) {
  if (!corners.has(track.trackType)) {
    const points = scenePoints(spatialSourceToScene(track.trackType, track.config))
    const reach = (axis) => [Math.min(...points.map((p) => p[axis])), Math.max(...points.map((p) => p[axis]))]
    corners.set(track.trackType, {
      dots: reach('x').flatMap((x) => reach('y').flatMap((y) => reach('z').map((z) => ({ x, y, z })))),
    })
  }
  return corners.get(track.trackType)
}

function lightAt(tracks, live, [ex, ey], ground) {
  const paints = tracks.map((track) => {
    const { hue, __blinkOn: on } = live[track.id]
    if (track.trackType === 'ColorField') return on === 0 ? [0, 0, 0] : [1, 1, 1]
    return hue == null ? [1 - ground, 1 - ground, 1 - ground] : hslToRgb(hue)
  })
  let light = 0
  for (const [dx, dy] of PIXELS) {
    const rgb = [ground, ground, ground]
    for (let n = 0; n < tracks.length; n += 1) {
      const alpha = opacityAt(tracks[n], live[tracks[n].id], ex + dx, ey + dy)
      if (alpha === 0) continue
      for (let i = 0; i < 3; i += 1) {
        const paint = paints[n][i]
        const mixed = (tracks[n].blend ?? 'screen') === 'screen' ? 1 - (1 - rgb[i]) * (1 - paint) : paint
        rgb[i] += (mixed - rgb[i]) * alpha
      }
    }
    light += 0.2126 * toLight(rgb[0]) + 0.7152 * toLight(rgb[1]) + 0.0722 * toLight(rgb[2])
  }
  return light / PIXELS.length
}

/** The most flashes (pairs of opposing changes of 10 %) in any one second. */
export function mostFlashes(series) {
  const turns = []
  let extreme = series[0].light
  let direction = 0
  for (const { time, light } of series) {
    const move = light - extreme
    if (direction === 0 ? Math.abs(move) >= 0.1 : -move * direction >= 0.1) {
      const darker = Math.min(light, extreme)
      if (darker < 0.8) turns.push(time)
      direction = Math.sign(move)
      extreme = light
    } else if (move * direction > 0) extreme = light
  }
  let most = 0
  for (let i = 0; i < turns.length; i += 1) {
    let j = i
    while (j < turns.length && turns[j] - turns[i] < 1 - 1e-9) j += 1
    most = Math.max(most, j - i)
  }
  return Math.floor(most / 2)
}

export function worst(tracks, controls, options) {
  const { frames, noticed } = run(tracks, controls, options)
  const ground = options?.stage?.backgroundColor === '#ffffff' ? 1 : 0
  // The mix, and each track on its own card.
  const pictures = tracks.length > 1 ? [tracks, ...tracks.map((track) => [track])] : [tracks]
  let flashes = 0
  for (const picture of pictures) {
    for (const { live } of frames) {
      placeScenes(picture, live, picture === tracks ? options?.stage : { ...options?.stage, presentationMode: 'mono' })
    }
    for (const eye of EYES) {
      flashes = Math.max(flashes, mostFlashes(frames.map(({ time, live }) => (
        { time, light: lightAt(picture, live, eye, ground) }
      ))))
    }
  }
  return { flashes, noticed }
}

// ── Patches made to flash ───────────────────────────────────────────────────

export const CONTROLS = {
  sinusoid: (rateHz = 40) => createSinusoidTrack({ rateHz, amplitude: 2 }),
  permutation: (rateHz = 50) => createPermutationTrack({ rateHz, amplitude: 2, nnotes: 2 }),
  lfo: () => createLfoTrack({ periodSec: 3, targetPeriodSec: 3, amplitude: 2 }),
}

export function drive(track, name, control, share = 1) {
  const [min, max] = VISUAL_PARAM_RANGE[name]
  track.params[name].value = (min + max) / 2
  track.params[name].mods = [createMod(control.id, (share * (max - min)) / 2)]
}

export function build(type, overrides = {}) {
  return createVisualTrack(type, {
    ...overrides,
    ...(type === 'ColorField' ? { config: { blinkEnabled: true, color: '#ffffff' } } : {}),
  })
}

// ── The inside of the scenes ────────────────────────────────────────────────
// Drawn from the stage's own scene, point by point, on the mix as it opens: 832
// by 512 pixels. The limiter clips polygons instead, so the two can disagree. An
// eye takes in a square of 144 pixels, as above.

const VIEW = { width: 832, height: 512, step: 12 }
const COLUMNS = Math.ceil(VIEW.width / VIEW.step)
const ROWS = Math.ceil(VIEW.height / VIEW.step)
const EYE_CELLS = 12

const rgbOf = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)

function insideOf(points, x, y) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [a, b] = [points[i], points[j]]
    if ((a.sy > y) !== (b.sy > y) && x < ((b.sx - a.sx) * (y - a.sy)) / (b.sy - a.sy) + a.sx) inside = !inside
  }
  return inside
}

/** The light every eye sees of the scenes in one frame. */
function lightInside(tracks, live, stage) {
  const scene = composeSpatialTrackScenes(tracks, { liveValues: live })
  const extent = sceneExtent(scene)
  const scale = sceneFitScale(VIEW.width, VIEW.height, extent)
  const theta = ((stage.camera?.yawDeg ?? 0) * Math.PI) / 180
  const bounds = stage.depthColor?.enabled ? rotatedSceneBounds(scene, theta) : null
  const at = (point) => project(point, {
    cx: VIEW.width / 2, cy: VIEW.height / 2 + (scale * (extent.minY + extent.maxY)) / 2, scale, theta,
  })
  const shapes = [
    ...scene.polys.filter(({ fill }) => fill && fill !== 'none').map((poly) => {
      const points = poly.pts.map(at)
      return {
        ...poly, z: points.reduce((sum, { z }) => sum + z, 0) / points.length, xs: points.map(({ sx }) => sx), ys: points.map(({ sy }) => sy),
        share: (x, y) => (insideOf(points, x, y) ? 1 : 0),
      }
    }),
    ...scene.dots.filter(({ fill }) => fill && fill !== 'none').map((dot) => {
      const { sx, sy, z } = at(dot)
      const [rx, ry] = [(dot.rx ?? dot.r) * scale, (dot.ry ?? dot.r) * scale]
      return {
        ...dot, z, xs: [sx - rx, sx + rx], ys: [sy - ry, sy + ry],
        share: (x, y) => (((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2 <= 1 ? 1 : 0),
      }
    }),
  ].sort((a, b) => a.z - b.z)

  const ground = rgbOf(stage.backgroundColor ?? '#07090c')
  const picture = Array.from({ length: COLUMNS * ROWS }, () => [...ground])
  for (const { fill, z, opacity = 1, xs, ys, share } of shapes) {
    const colour = rgbOf(depthTint(z, bounds, stage.depthColor, fill))
    const from = (low) => Math.max(0, Math.floor(low / VIEW.step))
    for (let row = from(Math.min(...ys)); row < Math.min(ROWS, Math.max(...ys) / VIEW.step); row += 1) {
      for (let column = from(Math.min(...xs)); column < Math.min(COLUMNS, Math.max(...xs) / VIEW.step); column += 1) {
        const alpha = opacity * share((column + 0.5) * VIEW.step, (row + 0.5) * VIEW.step)
        const cell = picture[row * COLUMNS + column]
        for (let i = 0; i < 3; i += 1) cell[i] += (colour[i] - cell[i]) * alpha
      }
    }
  }
  const light = picture.map(([r, g, b]) => 0.2126 * toLight(r) + 0.7152 * toLight(g) + 0.0722 * toLight(b))
  const seen = []
  for (let row = 0; row + EYE_CELLS <= ROWS; row += 5) {
    for (let column = 0; column + EYE_CELLS <= COLUMNS; column += 5) {
      let sum = 0
      for (let i = 0; i < EYE_CELLS ** 2; i += 1) {
        sum += light[(row + Math.floor(i / EYE_CELLS)) * COLUMNS + column + (i % EYE_CELLS)]
      }
      seen.push(sum / EYE_CELLS ** 2)
    }
  }
  return seen
}

export function worstInside(tracks, controls, options = {}) {
  const stage = { backgroundColor: '#07090c', camera: { yawDeg: 20 }, ...options.stage }
  const { frames, noticed } = run(tracks, controls, { seconds: 2.5, ...options, stage })
  const seen = frames.map(({ time, live }) => ({ time, light: lightInside(tracks, live, stage) }))
  let flashes = 0
  for (let eye = 0; eye < seen[0].light.length; eye += 1) {
    flashes = Math.max(flashes, mostFlashes(seen.map(({ time, light }) => ({ time, light: light[eye] }))))
  }
  return { flashes, noticed }
}
