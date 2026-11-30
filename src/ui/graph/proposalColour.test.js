// The colour that marks what a link proposes (draftOverlay.js) is text in the
// banner, on the panel's tag and on the canvas's edge labels, so it is held to
// the ratio the layout's comment promises for every other text token: WCAG AA
// for small text, in every skin.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const LAYOUT = readFileSync(new URL('../../routes/+layout.svelte', import.meta.url), 'utf8')
const AA_SMALL_TEXT = 4.5

function skins() {
  const found = {}
  for (const match of LAYOUT.matchAll(/:global\(:root\[data-skin='(\w+)'\]\)\s*\{([\s\S]*?)\n {2}\}/g)) {
    found[match[1]] = Object.fromEntries(
      [...match[2].matchAll(/--app-([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]))
  }
  return found
}

function luminance(hex) {
  const channel = (i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

describe('the proposal colour', () => {
  const all = skins()

  it('is defined by every skin', () => {
    expect(Object.keys(all).sort()).toEqual(['aurora', 'daylight', 'ember', 'midnight', 'paper'])
    for (const [skin, tokens] of Object.entries(all)) {
      expect(tokens.proposal, skin).toMatch(/^#/)
      expect(tokens['on-proposal'], skin).toMatch(/^#/)
    }
  })

  it('reads as small text on every ground it is drawn on, and carries text itself', () => {
    for (const [skin, tokens] of Object.entries(all)) {
      for (const ground of ['bg', 'surface', 'surface-2', 'accent-soft', 'canvas']) {
        expect(contrast(tokens.proposal, tokens[ground]), `${skin}: proposal on ${ground}`)
          .toBeGreaterThanOrEqual(AA_SMALL_TEXT)
      }
      expect(contrast(tokens['on-proposal'], tokens.proposal), `${skin}: on-proposal`)
        .toBeGreaterThanOrEqual(AA_SMALL_TEXT)
    }
  })
})
