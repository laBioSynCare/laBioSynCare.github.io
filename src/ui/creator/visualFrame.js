// One frame of the visual tracks, after modulation: advance what runs freely,
// then let the flash limit decide what may be drawn. PresetCreator.svelte calls
// this from its rAF loop, and flashLimiter.test.js calls it the same way.

import { createFlashLimiter } from './flashLimiter.js'
import { advanceVisualPhase } from './patchFrame.js'
import { isSpatialVisualTrackType } from './visualTrackModel.js'

export function createVisualFrame() {
  const limiter = createFlashLimiter()
  let phases = {}

  /** Start every phase again. The limit keeps counting: it is the same screen. */
  function restart() {
    phases = {}
  }

  /**
   * Writes into each track's live values: __blinkOn, __oscVal, __ringPhase or
   * __turns for the drawing code; __flashNotice and __flashNoticeHz for the card.
   *
   * @param {Array<object>} tracks
   * @param {Record<string, object>} liveValues  already modulated
   * @param {{ dt: number, sceneTime: number, frameTime: number, stage?: object, flashAccepted: boolean }} frame
   *   `dt` and `sceneTime` come from the engine's clock, `frameTime` from the
   *   display's, all in seconds; `stage` is the draft's `visualStage`
   */
  function step(tracks, liveValues, { dt, sceneTime, frameTime, stage, flashAccepted }) {
    for (const track of tracks) {
      const live = liveValues[track.id] ?? (liveValues[track.id] = {})
      const advanced = advanceVisualPhase(track, {
        phase: phases[track.id] ?? 0,
        live,
        dt,
        flashAccepted,
      })
      live.__flashHz = advanced?.flashHz ?? null
      // Scenes turn by absolute time, at the stage's own frame rate.
      if (isSpatialVisualTrackType(track.trackType)) {
        const speed = Number(live.rotationSpeed ?? track.params?.rotationSpeed?.value) || 0
        live.__turns = speed * sceneTime
      }
      if (!advanced) continue
      phases[track.id] = advanced.phase
      if (advanced.kind === 'blink') live.__blinkOn = advanced.blinkOn
      else if (advanced.kind === 'osc') live.__oscVal = advanced.oscVal
      else if (advanced.kind === 'ring') live.__ringPhase = advanced.ringPhase
      else live.__turns = advanced.turns
    }

    const { notices, rateHz } = limiter.step(tracks, liveValues, {
      time: frameTime,
      sceneTime,
      stage,
      accepted: flashAccepted,
    })
    for (const track of tracks) {
      const live = liveValues[track.id]
      live.__flashNotice = notices.has(track.id)
      live.__flashNoticeHz = live.__flashNotice ? (notices.get(track.id) ?? rateHz) : null
    }
  }

  return { step, restart }
}
