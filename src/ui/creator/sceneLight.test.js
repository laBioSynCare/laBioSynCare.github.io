import { describe, expect, it } from 'vitest'
import { CELL, CELLS, CELL_COLUMNS, CELL_ROWS, paintScenes, placeScenes } from './sceneLight.js'

const STAGE = { fit: { scale: 1, middle: 0 }, yaw: 0, strokeWidth: 1 }
const square = (x, y, side, extra = {}) => ({
  pts: [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => ({ x: x + i * side, y: y + j * side, z: extra.z ?? 0 })),
  fill: '#ffffff', closed: true, ...extra,
})
const track = (scene, extra = {}) => ({
  scene: { segments: [], dots: [], polys: [], ...scene },
  size: 1, x: 0, y: 0, z: 0, turns: 0, opacity: 1, blend: 'normal', ...extra,
})

function paint(tracks, { lean = 0, ...stage } = {}) {
  const cells = new Float64Array(3 * CELLS.length)
  paintScenes(cells, placeScenes(tracks, { ...STAGE, ...stage }), lean)
  return cells
}
/** Everything painted, as an area of full white. */
const total = (cells) => cells.reduce((sum, light) => sum + light, 0) * (CELL * CELL) / 3

describe('the inside of the scenes, cell by cell', () => {
  it('lays the cells over the stage around its middle', () => {
    expect(CELLS).toHaveLength(CELL_COLUMNS * CELL_ROWS)
    expect(CELLS.reduce((sum, { x }) => sum + x, 0)).toBeCloseTo(0, 9)
    expect(CELLS.reduce((sum, { y }) => sum + y, 0)).toBeCloseTo(0, 9)
  })

  it('gives each cell the part of a shape that lies in it', () => {
    expect(total(paint([track({ polys: [square(0.03, -0.2, 0.4)] })]))).toBeCloseTo(0.16, 6)
    expect(total(paint([track({ dots: [{ x: 0.1, y: 0.1, z: 0, r: 0.3, fill: '#ffffff' }] })]))).toBeCloseTo(Math.PI * 0.09, 6)
    expect(total(paint([track({ dots: [{ x: 0.1, y: 0.1, z: 0, r: 0.02, fill: '#ffffff' }] })]))).toBeCloseTo(Math.PI * 0.0004, 6)
    expect(total(paint([track({ segments: [{ a: { x: -1, y: 0.05, z: 0 }, b: { x: 1, y: 0.05, z: 0 }, width: 0.05, color: '#ffffff' }] })]))).toBeCloseTo(0.1, 6)
  })

  it('changes little when a shape moves little', () => {
    const at = (x) => paint([track({ polys: [square(x, 0, 0.5)] })])
    const [a, b] = [at(0.0874), at(0.0876)]
    for (let i = 0; i < a.length; i += 1) expect(Math.abs(a[i] - b[i])).toBeLessThan(0.002)
  })

  it('moves, turns, scales and fits as the stage does', () => {
    const scene = { dots: [{ x: 1, y: 0, z: 0, r: 0.05, fill: '#ffffff' }] }
    const middle = (cells) => {
      let [x, y, sum] = [0, 0, 0]
      CELLS.forEach((cell, i) => { x += cell.x * cells[3 * i]; y += cell.y * cells[3 * i]; sum += cells[3 * i] })
      return [x / sum, y / sum]
    }
    const near = (cells, [x, y]) => {
      expect(Math.abs(middle(cells)[0] - x)).toBeLessThan(CELL / 2)
      expect(Math.abs(middle(cells)[1] - y)).toBeLessThan(CELL / 2)
    }
    near(paint([track(scene)]), [1, 0])
    near(paint([track(scene, { turns: 0.5 })]), [-1, 0])
    near(paint([track(scene, { x: 0.5, y: -0.5 })]), [1.5, -0.5])
    near(paint([track(scene, { size: 0.5 })]), [0.5, 0])
    near(paint([track(scene)], { fit: { scale: 0.5, middle: 0.6 } }), [0.5, -0.3])
    // A quarter turn puts it in front or behind: only the lean moves it then.
    near(paint([track(scene, { turns: 0.25 })]), [0, 0])
    near(paint([track(scene, { turns: 0.25 })], { lean: 0.4 }), [-0.4, 0])
  })

  it('puts the nearer shape on top, whatever the order of the tracks', () => {
    const near = track({ polys: [square(-0.35, -0.35, 0.7, { fill: '#000000', z: 1 })] })
    const far = track({ polys: [square(-0.35, -0.35, 0.7, { z: -1 })] })
    expect(total(paint([near, far]))).toBeCloseTo(0, 6)
    expect(total(paint([far, near]))).toBeCloseTo(0, 6)
  })

  it('tints by depth over all the scenes together', () => {
    const depthColor = { enabled: true, near: '#ffffff', far: '#000000', strength: 1 }
    const still = track({ polys: [square(-0.35, -0.35, 0.7)] })
    const other = (z) => track({ dots: [{ x: 2, y: 0.9, z: 0, r: 0.001, fill: '#ffffff' }] }, { z })
    expect(total(paint([still, other(-2)], { depthColor }))).toBeCloseTo(0.49, 2)
    expect(total(paint([still, other(2)], { depthColor }))).toBeCloseTo(0, 2)
  })
})
