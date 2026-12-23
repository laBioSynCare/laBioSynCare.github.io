// Shared release/teardown helpers for the audio engines.
//
// Both live between the audio clock and the main thread, and both got that
// relationship wrong in the same way: teardown was scheduled from the moment
// stopVoice() was *called* rather than from the moment the release ramp
// *ends*. Stopping a voice ahead of time — which is what any lookahead
// scheduler does, and what the planned Worker scheduler will do at 100 ms of
// lookahead — therefore disconnected the voice long before it was meant to
// stop sounding. The engines share this module so the two cannot drift again.

/**
 * Wall-clock delay, in milliseconds, until it is safe to disconnect a voice
 * whose release ramp ends at `tEnd` on the audio clock. Derived from the audio
 * clock every time: `setTimeout` is used only for garbage collection, never
 * for anything audible (CLAUDE.md §3.1).
 *
 * @param {BaseAudioContext} ctx
 * @param {number} tEnd  AudioContext time at which the release ramp completes.
 * @param {number} [graceSeconds]
 * @returns {number}
 */
export function teardownDelayMs(ctx, tEnd, graceSeconds = 0.05) {
  const now = ctx?.currentTime ?? 0
  return Math.max(0, (tEnd - now + graceSeconds) * 1000)
}

// Time constants in one release: seven take the level below a thousandth.
const RELEASE_TIME_CONSTANTS = 7

/**
 * Fade a gain AudioParam out, starting at `t` from whatever value its
 * automation has there.
 *
 * A linear ramp cannot do this alone. It starts at the previous automation
 * *event*, and `cancelAndHoldAtTime(t)` leaves one at `t` only when a ramp was
 * under way. After the attack there is none, so the "release" ran from the end
 * of the attack: a voice stopped one second later fell to 5% at once, a click.
 * `setTargetAtTime` starts at `t` itself.
 *
 * Without `cancelAndHoldAtTime`, the value now is pinned instead. That is right
 * for a stop at the current time, which is how the application stops a voice.
 *
 * @param {AudioParam} param
 * @param {number} t
 * @param {number} tEnd
 */
export function holdThenRelease(param, t, tEnd) {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(t)
    param.setTargetAtTime(0, t, (tEnd - t) / RELEASE_TIME_CONSTANTS)
  } else {
    param.cancelScheduledValues(t)
    param.setValueAtTime(param.value, t)
    param.linearRampToValueAtTime(0.0001, tEnd)
  }
}

/**
 * Run `teardown` once the audio clock has passed `tEnd`. The timer only wakes us
 * up: a context that is suspended, or whose clock runs slower than the wall
 * clock, has not finished the release when it fires, so ask the clock again.
 *
 * @param {BaseAudioContext} ctx
 * @param {number} tEnd
 * @param {() => void} teardown
 */
export function afterRelease(ctx, tEnd, teardown) {
  setTimeout(() => {
    if (ctx && ctx.state !== 'closed' && ctx.currentTime < tEnd) afterRelease(ctx, tEnd, teardown)
    else teardown()
  }, teardownDelayMs(ctx, tEnd))
}
