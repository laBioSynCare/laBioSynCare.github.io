// What the inside of the 3-D scenes looks like, cell by cell, for the flash
// limit. A scene is not a solid box: its dots, branches and hills pass a spot one
// after the other when it moves, and each one passing is a change of light there.
//
// Pure. It follows SceneStage.svelte: the same projection, depth order, tint and
// stroke widths. Shapes become polygons, and a cell takes the part of each
// polygon that lies in it, so that a small movement is a small change.

import { hexColour, toLight, toScreen, BLEND } from './light.js'
import { depthTint } from '../field/scene/sceneGeom.js'

// The stage is two units high. Four cells make a spot of the limiter's size.
export const CELL = 0.175
export const CELL_COLUMNS = 28
export const CELL_ROWS = 12
const LEFT = -(CELL_COLUMNS / 2) * CELL
const BOTTOM = -(CELL_ROWS / 2) * CELL

/** The middle of every cell, in the form the limiter's own shapes take. */
export const CELLS = Array.from({ length: CELL_COLUMNS * CELL_ROWS }, (_, at) => {
  const x = LEFT + ((at % CELL_COLUMNS) + 0.5) * CELL
  const y = BOTTOM + (Math.floor(at / CELL_COLUMNS) + 0.5) * CELL
  return { x, y, r: Math.hypot(x, y), turn: Math.atan2(y, x) / (2 * Math.PI) }
})

const painted = (colour) => typeof colour === 'string' && colour !== 'none'

// A circle as a polygon with the same area.
function circle(sides) {
  const reach = Math.sqrt((2 * Math.PI) / (sides * Math.sin((2 * Math.PI) / sides)))
  return Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * (i + 0.5)) / sides
    return [reach * Math.cos(angle), reach * Math.sin(angle)]
  })
}
const ROUND = circle(12)
const TINY = circle(4)

/** Clip a polygon to one side of a line across `axis`, into `out`. */
function clip(points, count, axis, edge, side, out) {
  let n = 0
  for (let i = 0; i < count; i += 1) {
    const j = i + 1 === count ? 0 : i + 1
    const a = side * (points[2 * i + axis] - edge)
    const b = side * (points[2 * j + axis] - edge)
    if (a >= 0) {
      out[2 * n] = points[2 * i]
      out[2 * n + 1] = points[2 * i + 1]
      n += 1
    }
    if ((a >= 0) !== (b >= 0)) {
      const t = a / (a - b)
      out[2 * n] = points[2 * i] + t * (points[2 * j] - points[2 * i])
      out[2 * n + 1] = points[2 * i + 1] + t * (points[2 * j + 1] - points[2 * i + 1])
      n += 1
    }
  }
  return n
}

function area(points, count) {
  let twice = 0
  for (let i = 0; i < count; i += 1) {
    const j = i + 1 === count ? 0 : i + 1
    twice += points[2 * i] * points[2 * j + 1] - points[2 * j] * points[2 * i + 1]
  }
  return Math.abs(twice) / 2
}

function paintCell(cells, cell, covered, colour, alpha, blend) {
  const share = Math.min(1, covered / (CELL * CELL))
  if (!(share > 0)) return
  for (let i = 0; i < 3; i += 1) {
    const light = cells[3 * cell + i]
    const under = toScreen(light)
    const over = under + (blend(under, colour[i]) - under) * alpha
    cells[3 * cell + i] = light + (toLight(over) - light) * share
  }
}

let work = [0, 0, 0, 0].map(() => new Float64Array(512))

/** Paint one polygon over the cells, each by the part of it that is covered. */
function paintPolygon(cells, points, count, colour, alpha, blend) {
  let left = Infinity
  let right = -Infinity
  let bottom = Infinity
  let top = -Infinity
  for (let i = 0; i < count; i += 1) {
    const x = points[2 * i]
    const y = points[2 * i + 1]
    if (x < left) left = x
    if (x > right) right = x
    if (y < bottom) bottom = y
    if (y > top) top = y
  }
  const inColumns = [Math.floor((left - LEFT) / CELL), Math.floor((right - LEFT) / CELL)]
  const inRows = [Math.floor((bottom - BOTTOM) / CELL), Math.floor((top - BOTTOM) / CELL)]
  const firstColumn = Math.max(0, inColumns[0])
  const lastColumn = Math.min(CELL_COLUMNS - 1, inColumns[1])
  const firstRow = Math.max(0, inRows[0])
  const lastRow = Math.min(CELL_ROWS - 1, inRows[1])
  // Most shapes of a tree are smaller than a cell: nothing to cut.
  if (inColumns[0] === inColumns[1] && inRows[0] === inRows[1]) {
    if (firstColumn === lastColumn && firstRow === lastRow) {
      paintCell(cells, firstRow * CELL_COLUMNS + firstColumn, area(points, count), colour, alpha, blend)
    }
    return
  }
  // Four cuts add at most one corner each time an edge crosses.
  if (work[0].length < 8 * count + 16) work = work.map(() => new Float64Array(16 * count + 32))
  const [a, b, c, d] = work
  for (let column = firstColumn; column <= lastColumn; column += 1) {
    const x = LEFT + column * CELL
    const inColumn = clip(a, clip(points, count, 0, x, 1, a), 0, x + CELL, -1, b)
    if (inColumn < 3) continue
    for (let row = firstRow; row <= lastRow; row += 1) {
      const y = BOTTOM + row * CELL
      const inCell = clip(c, clip(b, inColumn, 1, y, 1, c), 1, y + CELL, -1, d)
      if (inCell < 3) continue
      paintCell(cells, row * CELL_COLUMNS + column, area(d, inCell), colour, alpha, blend)
    }
  }
}

/**
 * Every shape of the scenes on one stage, placed on it and sorted far to near, as
 * the stage composes them. Good for both eyes: see `paintScenes`.
 *
 * @param {Array<{ scene: object, size: number, x: number, y: number, z: number,
 *   turns: number, opacity: number, blend: string }>} drawn
 * @param {{ fit: { scale: number, middle: number }, yaw: number,
 *   depthColor?: object, strokeWidth: number }} stage
 */
export function placeScenes(drawn, { fit, yaw, depthColor, strokeWidth }) {
  const items = []
  let minZ = Infinity
  let maxZ = -Infinity
  for (const track of drawn) {
    const turned = 2 * Math.PI * track.turns + yaw
    const cos = Math.cos(turned) * track.size
    const sin = Math.sin(turned) * track.size
    const scale = fit.scale * track.size
    const blend = BLEND[track.blend] ?? BLEND.normal
    // Three numbers a point: across, up, and depth.
    const place = (points) => {
      const placed = new Float64Array(3 * points.length)
      points.forEach((p, i) => {
        const z = -p.x * sin + p.z * cos + track.z
        if (z < minZ) minZ = z
        if (z > maxZ) maxZ = z
        placed[3 * i] = fit.scale * (p.x * cos + p.z * sin + track.x)
        placed[3 * i + 1] = fit.scale * (p.y * track.size + track.y - fit.middle)
        placed[3 * i + 2] = z
      })
      return placed
    }
    const add = (shape, points, details) => {
      const alpha = Math.min(1, Math.max(0, shape.opacity ?? 1)) * track.opacity
      if (!(alpha > 0)) return
      let z = 0
      for (let i = 2; i < points.length; i += 3) z += points[i]
      items.push({ points, z: (3 * z) / points.length, alpha, blend, closed: true, ...details })
    }
    for (const { a, b, width, color, opacity } of track.scene.segments) {
      add({ opacity }, place([a, b]), { closed: false, stroke: color, width: (width ?? 0.01) * scale * strokeWidth })
    }
    for (const dot of track.scene.dots) {
      const [x, y, z] = place([dot])
      const rx = (dot.rx ?? dot.r ?? 0.01) * scale
      const ry = (dot.ry ?? dot.r ?? 0.01) * scale
      const outline = Math.max(rx, ry) < CELL / 2 ? TINY : ROUND
      const points = new Float64Array(3 * outline.length)
      outline.forEach(([across, up], i) => points.set([x + rx * across, y + ry * up, z], 3 * i))
      add(dot, points, { fill: dot.fill, stroke: dot.stroke, width: (dot.strokeWidth ?? 0) * scale * strokeWidth })
    }
    for (const poly of track.scene.polys) {
      add(poly, place(poly.pts), {
        closed: poly.closed !== false, fill: poly.fill, stroke: poly.stroke, width: (poly.strokeWidth || 0.004) * scale * strokeWidth,
      })
    }
  }
  items.sort((p, q) => p.z - q.z)

  const bounds = depthColor?.enabled ? (maxZ > minZ ? { minZ, maxZ } : { minZ: -1, maxZ: 1 }) : null
  const known = new Map()
  const colour = (hex, z) => {
    if (!painted(hex)) return null
    if (bounds) return hexColour(depthTint(z, bounds, depthColor, hex), [1, 1, 1])
    if (!known.has(hex)) known.set(hex, hexColour(hex, [1, 1, 1]))
    return known.get(hex)
  }
  for (const item of items) {
    item.fill = colour(item.fill, item.z)
    item.stroke = item.width > 0 ? colour(item.stroke, item.z) : null
  }
  return items
}

/**
 * Paint placed scenes over the cells.
 *
 * @param {Float64Array} cells  light of red, green and blue in every cell
 * @param {ReturnType<typeof placeScenes>} items
 * @param {number} lean  how far one unit of depth moves a point sideways, for
 *   this eye
 */
export function paintScenes(cells, items, lean = 0) {
  const flat = []
  const quad = new Float64Array(8)
  for (const { points, closed, fill, stroke, width, alpha, blend } of items) {
    const count = points.length / 3
    for (let i = 0; i < count; i += 1) {
      flat[2 * i] = points[3 * i] + lean * points[3 * i + 2]
      flat[2 * i + 1] = points[3 * i + 1]
    }
    if (fill) paintPolygon(cells, flat, count, fill, alpha, blend)
    if (!stroke) continue
    for (let i = closed ? 0 : 1; i < count; i += 1) {
      const j = i === 0 ? count - 1 : i - 1
      const ax = flat[2 * j]
      const ay = flat[2 * j + 1]
      const bx = flat[2 * i]
      const by = flat[2 * i + 1]
      const half = width / 2 / (Math.hypot(bx - ax, by - ay) || 1)
      const nx = (ay - by) * half
      const ny = (bx - ax) * half
      quad[0] = ax + nx; quad[1] = ay + ny
      quad[2] = bx + nx; quad[3] = by + ny
      quad[4] = bx - nx; quad[5] = by - ny
      quad[6] = ax - nx; quad[7] = ay - ny
      paintPolygon(cells, quad, 4, stroke, alpha, blend)
    }
  }
}
