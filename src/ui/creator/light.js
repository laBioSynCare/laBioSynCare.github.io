// Screen colours as light, for the flash limit. Pure functions and tables.
//
// The picture the limiter works out needs thousands of these for every frame,
// so the sRGB curve and its inverse come from tables.

const table = (size, curve) => Float64Array.from({ length: size + 1 }, (_, i) => curve(i / size))
const LIGHT = table(1024, (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
const SCREEN = table(8192, (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))
const unit = (v) => Math.min(1, Math.max(0, v))

/** Light given off by a screen value (0..1), and back. */
export const toLight = (v) => LIGHT[Math.round(unit(v) * 1024)]
export const toScreen = (v) => SCREEN[Math.round(unit(v) * 8192)]

/** Relative luminance (WCAG) of a screen colour. */
export const luminance = ([r, g, b]) => 0.2126 * toLight(r) + 0.7152 * toLight(g) + 0.0722 * toLight(b)

/** The Studio draws hues at about 92 % saturation and 62 % lightness. */
export function hueColour(hue) {
  return [0, 8, 4].map((n) => {
    const k = (n + (((hue % 360) + 360) % 360) / 30) % 12
    return 0.62 - 0.35 * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  })
}

export function hexColour(hex, fallback) {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex ?? '')
  return match ? match.slice(1).map((part) => parseInt(part, 16) / 255) : fallback
}

/** The blend modes a visual track may use, on screen values. */
export const BLEND = {
  normal: (under, paint) => paint,
  multiply: (under, paint) => under * paint,
  lighten: (under, paint) => Math.max(under, paint),
  difference: (under, paint) => Math.abs(under - paint),
  overlay: (under, paint) => (under < 0.5 ? 2 * under * paint : 1 - 2 * (1 - under) * (1 - paint)),
  screen: (under, paint) => under + paint - under * paint,
}
