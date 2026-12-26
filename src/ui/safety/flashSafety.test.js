import { describe, expect, it } from 'vitest'
import {
  FLASH_SAFE_MAX_HZ,
  clampFlashRate,
  flashNotice,
  flashRiskLevel,
  requiresFlashAcknowledgement,
} from './flashSafety.js'

describe('flashSafety', () => {
  it('caps the flash rate at the general-safe ceiling unless accepted', () => {
    expect(clampFlashRate(18)).toBe(FLASH_SAFE_MAX_HZ)
    expect(clampFlashRate(2)).toBe(2)
    expect(clampFlashRate(18, { accepted: true })).toBe(18)
    expect(clampFlashRate(-5)).toBe(0)
  })

  it('classifies risk by rate and band', () => {
    expect(flashRiskLevel(2)).toBe('safe')
    expect(flashRiskLevel(3)).toBe('safe')
    expect(flashRiskLevel(8)).toBe('caution') // above 3, outside the peak band
    expect(flashRiskLevel(18)).toBe('high') // in the 15–25 Hz peak band
    expect(flashRiskLevel(18, { isRed: true })).toBe('high')
  })

  it('requires acknowledgement only above the safe ceiling', () => {
    expect(requiresFlashAcknowledgement(3)).toBe(false)
    expect(requiresFlashAcknowledgement(3.5)).toBe(true)
  })

  it('warns of the flashes drawn when they are riskier than the rate asked for', () => {
    // A 60 Hz screen shows 40 Hz as 20 flashes a second.
    const { level, text } = flashNotice({ askedHz: 40, drawnHz: 20 })
    expect(level).toBe('high')
    expect(text).toContain('40.0 Hz is drawn as 20 flashes a second on this screen')
    expect(text).toContain('highest-risk band')
  })

  it('never lets the flashes drawn soften the warning', () => {
    expect(flashNotice({ askedHz: 20, drawnHz: 4, mixHz: 4 })).toMatchObject({ level: 'high' })
    expect(flashNotice({ askedHz: 20, drawnHz: 4 }).text).toMatch(/^20\.0 Hz: /)
  })

  it('allows for a count that is one off', () => {
    // 35 Hz on a 60 Hz screen is 25 flashes a second, counted as 24 to 26.
    for (const drawnHz of [24, 25, 26]) expect(flashNotice({ askedHz: 35, drawnHz }).level).toBe('high')
    expect(flashNotice({ drawnHz: 14 }).level).toBe('high')
    // A count next to the rate asked for says nothing new.
    expect(flashNotice({ askedHz: 14, drawnHz: 15 })).toMatchObject({ level: 'caution', text: expect.stringMatching(/^14\.0 Hz: /) })
    expect(flashNotice({ drawnHz: 3 }).level).toBe('safe')
    expect(flashNotice({ drawnHz: 4 }).level).toBe('caution')
  })

  it('warns of what the tracks do together', () => {
    const { level, text } = flashNotice({ askedHz: 10, drawnHz: 10, mixHz: 20 })
    expect(level).toBe('high')
    expect(text).toMatch(/^20 flashes a second together with the other tracks: /)
  })

  it('gives the count when no rate was asked for, the larger one if they differ', () => {
    expect(flashNotice({ drawnHz: 17 })).toMatchObject({ level: 'high', text: expect.stringMatching(/^17 flashes a second: /) })
    expect(flashNotice({ drawnHz: 5, mixHz: 9 }).text).toMatch(/^9 flashes a second together/)
  })
})
