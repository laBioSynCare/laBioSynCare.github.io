import { describe, expect, it } from 'vitest'
import { FLASH_SAFE_MAX_HZ } from '../safety/flashSafety.js'
import { controlStateFor } from './patchFrame.js'
import { createVisualFrame } from './visualFrame.js'
import { evalParamValue } from './modulation.js'
import { EXAMPLE_PATCHES } from './examplePatches.js'
import { FIELD_STARTERS, createFieldStarterDraft } from './fieldStarters.js'
import {
  VISUAL_PARAM_RANGE,
  VISUAL_TRACK_TYPES,
  createLfoTrack,
  createMod,
  createPermutationTrack,
  createSinusoidTrack,
  createVisualTrack,
  visualParamNames,
} from './presetDraft.js'
import { disparity, project, sceneExtent, sceneFitScale, scenePoints } from '../field/scene/sceneGeom.js'
import { spatialSourceToScene, transformSpatialScene } from './spatialScene.js'
import { isSpatialVisualTrackType } from './visualTrackModel.js'

// ── The Studio's frame loop, without the Studio ─────────────────────────────

function run(tracks, controls, { seconds = 4, fps = 60, accepted = false, startAt = 0, jitter = 0, stage } = {}) {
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
function mostFlashes(series) {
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

function worst(tracks, controls, options) {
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

const CONTROLS = {
  sinusoid: (rateHz = 40) => createSinusoidTrack({ rateHz, amplitude: 2 }),
  permutation: (rateHz = 50) => createPermutationTrack({ rateHz, amplitude: 2, nnotes: 2 }),
  lfo: () => createLfoTrack({ periodSec: 3, targetPeriodSec: 3, amplitude: 2 }),
}

function drive(track, name, control, share = 1) {
  const [min, max] = VISUAL_PARAM_RANGE[name]
  track.params[name].value = (min + max) / 2
  track.params[name].mods = [createMod(control.id, (share * (max - min)) / 2)]
}

function build(type, overrides = {}) {
  return createVisualTrack(type, {
    ...overrides,
    ...(type === 'ColorField' ? { config: { blinkEnabled: true, color: '#ffffff' } } : {}),
  })
}

function seeded(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('the counter itself', () => {
  it('sees the flashes that consent lets through', () => {
    const track = build('Blink')
    track.params.blinkRate.value = 10
    expect(worst([track], [], { accepted: true }).flashes).toBeGreaterThanOrEqual(9)

    // Each half swing carries the scene across a spot: on, and off again.
    const moved = build('TreeScene')
    const control = CONTROLS.sinusoid(4)
    drive(moved, 'x', control)
    expect(worst([moved], [control], { accepted: true }).flashes).toBeGreaterThanOrEqual(7)
  })
})

describe('without consent, at most three flashes in any second', () => {
  for (const type of VISUAL_TRACK_TYPES) {
    it(`${type}: every rate at its maximum`, () => {
      const track = build(type)
      for (const name of ['blinkRate', 'oscRate', 'rotationSpeed']) {
        if (track.params[name]) track.params[name].value = VISUAL_PARAM_RANGE[name][1]
      }
      expect(worst([track], []).flashes).toBeLessThanOrEqual(FLASH_SAFE_MAX_HZ)
    })

    it(`${type}: every parameter under every control at its fastest`, () => {
      for (const name of visualParamNames(type)) {
        for (const [label, make] of Object.entries(CONTROLS)) {
          for (const rate of label === 'lfo' ? [null] : [4, 9, 17, undefined]) {
            const track = build(type)
            const control = make(rate ?? undefined)
            drive(track, name, control)
            for (const background of rate === 4 || rate === 17 ? ['#04060a'] : ['#04060a', '#ffffff']) {
              const { flashes } = worst([track], [control], { seconds: 2, stage: { backgroundColor: background } })
              expect(flashes, `${name} under ${label} at ${rate ?? 'its fastest'} on ${background}`)
                .toBeLessThanOrEqual(FLASH_SAFE_MAX_HZ)
            }
          }
        }
      }
    })
  }

  // A longer search, by hand: FLASH_PATCHES=2000 FLASH_SEED=7 npx vitest run
  // src/ui/creator/flashLimiter.test.js -t random. Both pictures are rough, so
  // expect a fourth flash, of barely 10 %, in about one patch in a thousand.
  it('several tracks and controls together, patches drawn at random', { timeout: 600_000 }, () => {
    const patches = Number(process.env.FLASH_PATCHES ?? 80)
    const random = seeded(Number(process.env.FLASH_SEED ?? 20261223))
    let over = 0
    const pick = (list) => list[Math.floor(random() * list.length)]
    for (let n = 0; n < patches; n += 1) {
      const controls = Array.from({ length: 1 + Math.floor(random() * 3) }, () => (
        random() < 0.5 ? CONTROLS.sinusoid(0.5 + random() * 12) : CONTROLS.permutation(1 + random() * 20)
      ))
      const tracks = Array.from({ length: 1 + Math.floor(random() * 3) }, () => {
        const track = build(pick(VISUAL_TRACK_TYPES))
        for (const name of visualParamNames(track.trackType)) {
          if (random() < 0.5) drive(track, name, pick(controls), 0.3 + random() * 0.7)
        }
        return track
      })
      const stage = {
        backgroundColor: pick(['#04060a', '#ffffff']),
        presentationMode: pick(['mono', 'stereo-pair']),
        camera: { yawDeg: pick([0, 20, 70]) },
      }
      const options = { fps: pick([30, 60, 120]), startAt: pick([0, 5000]), jitter: pick([0, 0.4]), seconds: 3, stage }
      const { flashes } = worst(tracks, controls, options)
      if (flashes > FLASH_SAFE_MAX_HZ) {
        over += 1
        console.log(`patch ${n}: ${flashes} flashes, ${tracks.map((t) => t.trackType)} ${JSON.stringify(options)}`)
      }
    }
    expect(over, `of ${patches} patches`).toBe(0)
  })
})

describe('what is within the limit is left alone', () => {
  it('keeps an exact 3 Hz steady at any display rate, without a notice', () => {
    for (const fps of [59.94, 60, 75, 120, 144]) {
      for (const jitter of [0, 0.4]) {
        const track = build('Blink')
        track.params.blinkRate.value = 3
        const { frames, noticed } = run([track], [], { fps, jitter, seconds: 60 })
        let pulses = 0
        for (let i = 1; i < frames.length; i += 1) {
          if (frames[i].live[track.id].__blinkOn > frames[i - 1].live[track.id].__blinkOn) pulses += 1
        }
        expect(noticed, `${fps} frames a second, jitter ${jitter}`).toBe(false)
        expect(pulses).toBeGreaterThanOrEqual(178)
      }
    }
  })

  it('never holds a slow sweep of any parameter', () => {
    for (const type of VISUAL_TRACK_TYPES) {
      for (const name of visualParamNames(type)) {
        if (['blinkRate', 'oscRate', 'rotationSpeed', 'duty'].includes(name)) continue
        const track = build(type)
        if (track.params.blinkRate) track.params.blinkRate.value = 1
        if (type === 'Spiral') track.params.rotationSpeed.value = 0.1
        const control = CONTROLS.sinusoid(0.2)
        control.amplitude = 1
        drive(track, name, control)
        const { noticed } = run([track], [control], { seconds: 10 })
        expect(noticed, `${type} ${name}`).toBe(false)
      }
    }
  })

  it('adds each visual type without a notice', () => {
    for (const type of VISUAL_TRACK_TYPES) {
      const { noticed } = run([createVisualTrack(type)], [], { seconds: 6 })
      const asksForMore = createVisualTrack(type).params.blinkRate?.value > FLASH_SAFE_MAX_HZ
      expect(noticed, type).toBe(asksForMore)
    }
  })

  it('leaves the shipped examples and starters alone unless they ask for more', () => {
    const drafts = [
      ...EXAMPLE_PATCHES.map((example) => [example.id, example.build()]),
      ...FIELD_STARTERS.map((starter) => [starter.id, createFieldStarterDraft(starter.id, { idFor: (role) => `${starter.id}-${role}` }).draft]),
    ]
    for (const [id, draft] of drafts) {
      const { noticed } = run(draft.visualTracks, draft.controlTracks, { seconds: 12 })
      const asksForMore = draft.visualTracks.some((track) => (
        (track.trackType === 'Blink' || track.config?.blinkEnabled) && track.params.blinkRate.value > FLASH_SAFE_MAX_HZ
      ))
      expect(noticed, id).toBe(asksForMore)
    }
  })
})

describe('consent', () => {
  it('draws exactly what the patch asks for, and still says so', () => {
    const track = build('Geometry')
    const control = CONTROLS.sinusoid(10)
    drive(track, 'hue', control)
    const { frames, noticed } = run([track], [control], { accepted: true, fps: 120 })
    for (const { time, live } of frames) {
      const value = controlStateFor(control, { now: time }).value
      expect(live[track.id].hue).toBeCloseTo(Math.min(360, Math.max(0, 180 + 180 * value)), 6)
    }
    expect(noticed).toBe(true)
  })
})

describe('the notice', () => {
  it('stays up while a rate moves in and out of the limit', () => {
    const track = build('Blink')
    const control = CONTROLS.sinusoid(2)
    drive(track, 'blinkRate', control)
    const { frames } = run([track], [control], { seconds: 6 })
    const states = frames.slice(60).map(({ live }) => live[track.id].__flashNotice)
    expect(new Set(states)).toEqual(new Set([true]))
  })
})
