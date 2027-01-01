import { describe, expect, it } from 'vitest'
import { course, edit, safeRoute } from '../src/engine/course'
import {
  cell,
  col,
  DRAFT,
  FINISH,
  HEIGHT,
  MID,
  PINGS,
  row,
  SIZE,
  START,
  WIDTH,
} from '../src/engine/grid'
import { predict, type Reading } from '../src/engine/model'
import { generate } from '../src/engine/terrain'
import { survey } from '../src/engine/survey'

describe('seabed', () => {
  it('matches the original simulation for a fixed seed', () => {
    const a = generate(729541)
    expect(a.sea[512]).toBeCloseTo(2.5360801836551152, 9)
    expect(generate(729541).sea).toEqual(a.sea)
    expect(generate(1).sea).not.toEqual(a.sea)
  })

  it('generates legal, traversable crossings with surveyed ports', () => {
    for (let seed = 0; seed < 100; seed++) {
      const { sea, solution } = generate(seed)
      expect(sea[START]).toBeCloseTo(7)
      expect(sea[FINISH]).toBeCloseTo(7)
      expect(solution).toHaveLength(WIDTH)
      expect(
        solution.every(
          (i, x) =>
            col(i) === x && sea[i] >= DRAFT && (!x || Math.abs(row(i) - row(solution[x - 1])) <= 1),
        ),
      ).toBe(true)
    }
  })

  it('rejects an impassable barrier and accepts a single opening at the threshold', () => {
    const sea = new Float64Array(SIZE).fill(6)
    for (let y = 0; y < HEIGHT; y++) sea[cell(20, y)] = 3
    expect(safeRoute(sea)).toBeNull()
    sea[cell(20, 2)] = DRAFT
    expect(safeRoute(sea)?.[20]).toBe(cell(20, 2))
  })
})

describe('inference', () => {
  it('matches the benchmark mean and standard deviation in metres', () => {
    const model = predict([
      { at: 512, depth: 2 },
      { at: 305, depth: 7 },
    ])
    expect(model.depth[427]).toBeCloseTo(4.77589252380845, 8)
    expect(model.uncertainty[427]).toBeCloseTo(0.86554755013455, 8)
  })

  it('conditions on readings without increasing uncertainty', () => {
    const prior = predict([])
    const updated = predict([{ at: 512, depth: 1.2 }])
    expect(updated.depth[512]).toBeCloseTo(1.2, 6)
    expect(updated.uncertainty[512]).toBeLessThan(0.001)
    expect(updated.uncertainty.every((v, i) => v >= 0 && v <= prior.uncertainty[i])).toBe(true)
  })

  it('rejects bad input and remains stable with adjacent observations', () => {
    expect(() => predict([{ at: 512, depth: NaN }])).toThrow()
    expect(() => predict([{ at: START, depth: 4 }])).toThrow()
    const game = survey(3)
    const near = Array.from({ length: PINGS }, (_, n) => game.ping(509 + n, [])!)
    const model = predict(near)
    expect(model.depth.every(Number.isFinite)).toBe(true)
    expect(model.uncertainty.every(Number.isFinite)).toBe(true)
  })
})

describe('player actions', () => {
  it('blocks duplicates, unreachable cells, invalid indices, ports and a ninth ping', () => {
    const game = survey(3),
      readings: Reading[] = []
    for (const p of [-1, SIZE, 0, 500.5, START, FINISH]) expect(game.ping(p, readings)).toBeNull()
    for (let n = 1; n <= PINGS; n++) {
      const at = cell(n, MID)
      readings.push(game.ping(at, readings)!)
      expect(game.ping(at, readings)).toBeNull()
    }
    expect(game.ping(512, readings)).toBeNull()
  })

  it('adds, replaces and removes waypoints without allowing jumps', () => {
    const a = cell(18, 4),
      b = cell(18, 2)
    expect(edit([a], cell(19, 7))).toBeNull()
    expect(edit([a], b)).toEqual([b])
    expect(edit([a], a)).toEqual([])
    expect(course([b])[18]).toBe(b)
    expect(() => course([b, a])).toThrow()
    expect(course([])).toEqual(Array.from({ length: WIDTH }, (_, i) => START + i))
  })

  it('grounds on the first unsafe cell and passes on the oracle route', () => {
    const game = survey(3)
    const result = game.cross([])
    expect(result.hit).toBe(course([]).find((i) => result.sea[i] < DRAFT))
    expect(result.hit).toBeDefined()
    expect(game.cross(result.solution.slice(1, -1)).hit).toBeUndefined()
  })
})
