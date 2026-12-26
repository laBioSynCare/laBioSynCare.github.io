// Flash-rate safety for visual stimulation.
//
// Photosensitive-epilepsy guidance (WCAG 2.3.1; Harding / ITU-R BT.1702) caps
// general and red flashing at no more than three per second; provocation peaks
// roughly in the 15–25 Hz band. This module is the runtime hard gate that
// complements the global on/off policy in visualSafety.js. The same threshold
// is modelled in the ontology as sstim-ex:limitFlickerWcag (ADR 0011).
//
// Pure functions only — no DOM, no stores — so they are unit-testable and can
// be reused by the visual engine later.

// No more than three flashes per second is the recognised general-safe ceiling.
export const FLASH_SAFE_MAX_HZ = 3

// Peak photosensitive-provocation band (Hz). Flashing here is highest risk.
export const FLASH_RISK_BAND = { min: 3, max: 60 }
export const FLASH_PEAK_BAND = { min: 15, max: 25 }

/**
 * Risk level for a flash rate.
 * @param {number} rateHz
 * @param {{ isRed?: boolean, highContrast?: boolean }} [opts]
 * @returns {'safe'|'caution'|'high'}
 */
export function flashRiskLevel(rateHz, opts = {}) {
  const rate = Number(rateHz) || 0
  if (rate <= FLASH_SAFE_MAX_HZ) return 'safe'
  const inPeak = rate >= FLASH_PEAK_BAND.min && rate <= FLASH_PEAK_BAND.max
  if (inPeak && (opts.isRed || opts.highContrast)) return 'high'
  if (inPeak) return 'high'
  return 'caution'
}

/**
 * Clamp a flash rate to the general-safe ceiling unless the user has explicitly
 * accepted the risk band this session.
 * @param {number} rateHz
 * @param {{ accepted?: boolean }} [opts]
 * @returns {number}
 */
export function clampFlashRate(rateHz, opts = {}) {
  const rate = Math.max(0, Number(rateHz) || 0)
  if (opts.accepted) return rate
  return Math.min(rate, FLASH_SAFE_MAX_HZ)
}

/** Whether a flash rate needs an explicit risk-band acknowledgement to run. */
export function requiresFlashAcknowledgement(rateHz) {
  return (Number(rateHz) || 0) > FLASH_SAFE_MAX_HZ
}

/** Short human-readable caption for a risk level (conservative wellness framing). */
export function flashRiskMessage(level) {
  switch (level) {
    case 'high':
      return 'This flash rate is in the highest-risk band for photosensitive epilepsy. Use with caution, or keep the rate at or below 3 Hz.'
    case 'caution':
      return 'This flash rate is above the general-safe 3 Hz guidance. Please be careful and stop if you feel unwell.'
    default:
      return 'At or below the general-safe 3 Hz flash guidance.'
  }
}

const RISK_ORDER = ['safe', 'caution', 'high']

/**
 * What a track card says once flashing above the ceiling is allowed.
 *
 * A screen can only change when it refreshes, so it may flash at another rate
 * than the one asked for: 40 Hz on a 60 Hz screen is 20 flashes a second, in the
 * peak band. The riskiest number decides. What is drawn can raise the warning
 * and never softens it.
 *
 * @param {{ askedHz?: number|null, drawnHz?: number, mixHz?: number }} rates
 *   the rate the track asks for, if it asks for one; the flashes counted in one
 *   second on its card; and the same for all tracks together
 * @returns {{ level: 'safe'|'caution'|'high', text: string }}
 */
export function flashNotice({ askedHz = null, drawnHz = 0, mixHz = 0 }) {
  // A count over one second can be one off either way. So a count next to the
  // rate asked for is that rate, and one next to the peak band is in it.
  const countLevel = (count) => {
    if (askedHz != null && Math.abs(count - askedHz) <= 1) return flashRiskLevel(askedHz)
    const nearPeak = count >= FLASH_PEAK_BAND.min - 1 && count <= FLASH_PEAK_BAND.max + 1
    return nearPeak ? 'high' : flashRiskLevel(count)
  }
  const card = { rate: drawnHz, level: countLevel(drawnHz), words: `${drawnHz} flashes a second` }
  const mix = { rate: mixHz, level: countLevel(mixHz), words: `${mixHz} flashes a second together with the other tracks` }
  const candidates = [card, mix].sort((a, b) => b.rate - a.rate)
  if (askedHz != null) {
    const words = `${askedHz.toFixed(1)} Hz`
    card.words = `${words} is drawn as ${card.words} on this screen`
    candidates.splice(0, 2, { rate: askedHz, level: flashRiskLevel(askedHz), words }, card, mix)
  }
  const rank = ({ level }) => RISK_ORDER.indexOf(level)
  const { level, words } = candidates.reduce((worst, next) => (rank(next) > rank(worst) ? next : worst))
  return { level, text: `${words}: ${flashRiskMessage(level)}` }
}
