import { describe, expect, it } from 'vitest'
import { FLASH_SAFE_MAX_HZ } from '../safety/flashSafety.js'
import { VISUAL_TRACK_TYPES, visualParamNames } from './presetDraft.js'
import { CONTROLS, build, drive, worst } from './flashTestKit.js'

function seeded(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('without consent, at most three flashes in any second', () => {
  // A longer search, by hand: FLASH_PATCHES=2000 FLASH_SEED=7 npx vitest run
  // src/ui/creator/flashLimiterSearch.test.js. Both pictures are rough, so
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
