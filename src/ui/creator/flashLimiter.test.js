import { describe, expect, it } from 'vitest'
import { FLASH_SAFE_MAX_HZ } from '../safety/flashSafety.js'
import { controlStateFor } from './patchFrame.js'
import { EXAMPLE_PATCHES } from './examplePatches.js'
import { FIELD_STARTERS, createFieldStarterDraft } from './fieldStarters.js'
import { VISUAL_PARAM_RANGE, VISUAL_TRACK_TYPES, createVisualTrack, visualParamNames } from './presetDraft.js'
import { createVisualFrame } from './visualFrame.js'
import { SPATIAL_VISUAL_TRACK_TYPES } from './visualTrackModel.js'
import { CONTROLS, build, drive, run, worst, worstInside } from './flashTestKit.js'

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
})

const LARGE = {
  DepthMarkers: { dotSizePx: 40, gridSize: 3, gridDotScaleX: 4, gridDotScaleY: 4, showCartesianPlane: false },
  AbstractScene: { sizeScale: 2.2 },
}
const DEEP = { depthColor: { enabled: true, near: '#ffffff', far: '#000000', strength: 1 } }

describe('what passes inside a scene counts too', () => {
  it('sees it when there is consent', () => {
    const grid = createVisualTrack('DepthMarkers', { config: LARGE.DepthMarkers })
    const control = CONTROLS.sinusoid(2)
    drive(grid, 'x', control, 0.25)
    expect(worstInside([grid], [control], { accepted: true }).flashes).toBeGreaterThan(FLASH_SAFE_MAX_HZ)
  })

  for (const type of SPATIAL_VISUAL_TRACK_TYPES) {
    it(`${type}: turning, sliding and growing`, () => {
      const make = () => createVisualTrack(type, { config: LARGE[type] ?? {} })
      for (const speed of [0.7, 1.3, VISUAL_PARAM_RANGE.rotationSpeed[1]]) {
        const track = make()
        track.params.rotationSpeed.value = speed
        expect(worstInside([track], []).flashes, `${speed} turns a second`).toBeLessThanOrEqual(FLASH_SAFE_MAX_HZ)
      }
      for (const [name, share] of [['x', 0.25], ['x', 0.4], ['y', 0.25], ['spatialScale', 0.5], ['rotationSpeed', 1]]) {
        for (const rate of [1, 2, 5]) {
          const track = make()
          const control = CONTROLS.sinusoid(rate)
          drive(track, name, control, share)
          expect(worstInside([track], [control]).flashes, `${name} at ${rate} Hz`).toBeLessThanOrEqual(FLASH_SAFE_MAX_HZ)
        }
      }
    })
  }

  it('colours by depth: one scene that moves in depth recolours the others', () => {
    for (const rate of [5, 20]) {
      const [still, moving] = [createVisualTrack('LandscapeScene'), createVisualTrack('DepthMarkers')]
      const control = CONTROLS.sinusoid(rate)
      drive(moving, 'z', control)
      const tracks = [still, moving]
      expect(worstInside(tracks, [control], { stage: DEEP, accepted: true }).flashes).toBeGreaterThan(FLASH_SAFE_MAX_HZ)
      const { flashes, noticed } = worstInside(tracks, [control], { stage: DEEP })
      expect(flashes, `depth at ${rate} Hz`).toBeLessThanOrEqual(FLASH_SAFE_MAX_HZ)
      expect(noticed).toBe(true)
    }
  })

  it('leaves a camera that turns by itself alone, at its fastest', () => {
    for (const type of SPATIAL_VISUAL_TRACK_TYPES) {
      const track = createVisualTrack(type, { config: LARGE[type] ?? {} })
      const stage = { camera: { yawDeg: 20, autoRotate: true, autoRotateSec: 6 } }
      expect(run([track], [], { seconds: 7, stage }).noticed, type).toBe(false)
    }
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

describe('what the notice says after consent', () => {
  const said = (tracks, controls, options) => {
    const { frames } = run(tracks, controls, { accepted: true, seconds: 3.5, ...options })
    return frames.map(({ live }) => live[tracks[0].id])
  }
  const blinkAt = (rate, duty = 0.5) => {
    const track = build('Blink')
    track.params.blinkRate.value = rate
    track.params.duty.value = duty
    return track
  }

  it('warns of the flashes the screen draws: 35 to 40 Hz is 25 to 20 a second at 60 Hz', () => {
    for (const rate of [35, 36, 38, 40]) {
      for (const jitter of [0, 0.3]) {
        const lives = said([blinkAt(rate)], [], { jitter })
        for (const live of lives.slice(75)) expect(live.__flashNoticeLevel, `${rate} Hz`).toBe('high')
        if (jitter) continue
        expect(lives.at(-1).__flashNoticeText).toContain(`${rate}.0 Hz is drawn as ${60 - rate} flashes a second`)
      }
    }
  })

  it('gives the rate asked for when the screen can draw it', () => {
    expect(said([blinkAt(20)], []).at(-1)).toMatchObject({
      __flashNoticeLevel: 'high', __flashNoticeText: expect.stringMatching(/^20\.0 Hz: /),
    })
    expect(said([blinkAt(40)], [], { fps: 120 }).at(-1)).toMatchObject({
      __flashNoticeLevel: 'caution', __flashNoticeText: expect.stringMatching(/^40\.0 Hz: /),
    })
  })

  it('counts flashes that no rate asks for', () => {
    const track = build('ColorField')
    track.config.blinkEnabled = false
    const control = CONTROLS.sinusoid(17)
    drive(track, 'opacity', control)
    const live = said([track], [control]).at(-1)
    expect(live.__flashNoticeLevel).toBe('high')
    expect(live.__flashNoticeText).toMatch(/^17 flashes a second: /)
  })

  it('counts the tracks together: two short pulses that take turns', () => {
    const [first, second] = [blinkAt(10, 0.17), blinkAt(10, 0.17)]
    // The second starts half a cycle later, because it is slower until then.
    const frame = createVisualFrame()
    const live = { [first.id]: {}, [second.id]: {} }
    for (let i = 0; i < 180; i += 1) {
      live[second.id].blinkRate = i < 12 ? 7.5 : 10
      frame.step([first, second], live, { dt: 1 / 60, sceneTime: i / 60, frameTime: i / 60, flashAccepted: true })
    }
    expect(live[first.id].__flashNoticeText).toMatch(/^20 flashes a second together with the other tracks: /)
    expect(live[first.id].__flashNoticeLevel).toBe('high')
  })

  it('holds still while nothing changes, and follows a slower rate within three seconds', () => {
    const steady = said([blinkAt(40)], [], { jitter: 0.3 }).slice(90)
    expect(new Set(steady.map((live) => live.__flashNoticeText)).size).toBe(1)

    const track = blinkAt(40)
    const frame = createVisualFrame()
    const live = { [track.id]: {} }
    for (let i = 0; i < 360; i += 1) {
      live[track.id].blinkRate = i < 180 ? 40 : 5
      frame.step([track], live, { dt: 1 / 60, sceneTime: i / 60, frameTime: i / 60, flashAccepted: true })
    }
    expect(live[track.id]).toMatchObject({ __flashNoticeLevel: 'caution', __flashNoticeText: expect.stringMatching(/^5\.0 Hz: /) })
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
