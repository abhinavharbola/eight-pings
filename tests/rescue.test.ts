import { describe, expect, it } from 'vitest'
import {
  mission,
  index,
  odds,
  sector,
  distance,
  canPlay,
  type Move,
} from '../src/engine/rescue/mission'
import { play, update } from '../src/engine/rescue/filter'
import { rival } from '../src/engine/rescue/rival'

const at = index(13, 8)
const ping: Move = { at, tool: 'range' }
const search: Move = { at, tool: 'rescue' }
const bay = mission(3, 'swell')

describe('Distress', () => {
  it('keeps two charges for recovery, ignores land and rejects invalid moves', () => {
    expect(canPlay(bay, 2, ping)).toBe(false)
    expect(canPlay(bay, 3, ping)).toBe(true)
    expect(canPlay(bay, 3, { ...ping, tool: 'bearing' })).toBe(false)
    expect(canPlay(bay, 2, search)).toBe(true)
    expect(play(bay, [{ at: 0, tool: 'range' }]).events).toHaveLength(0)
    expect(play(bay, Array(9).fill(ping)).power).toBe(2)
  })
  it('never exposes the path during play and reproduces the public filter', () => {
    const first = play(bay, [ping])
    expect(first.trail).toBeNull()
    const p = update(bay, bay.prior, ping, first.events[0].reading, 0, true)
    expect(first.belief).toEqual(p)
    expect(p).toEqual(play(mission(3, 'swell'), [ping]).belief)
  })
  it('conditions on an exact compass sector, including a direct contact', () => {
    expect(sector(at, at)).toBe(8)
    expect(sector(at, at + 1)).toBe(0)
    expect(sector(at, at - 27)).toBe(6)
    const p = update(bay, bay.prior, { at, tool: 'bearing' }, 8, 0, false)
    expect(p[at]).toBe(1)
    expect(odds(bay, p, at)).toBe(1)
  })
  it('accounts for clipping at zero in the range likelihood', () => {
    const a = bay.prior[at] * (1 - bay.noise),
      b = bay.prior[at + 1] * bay.noise
    const p = update(bay, bay.prior, ping, 0, 0, false)
    expect(p[at] / p[at + 1]).toBeCloseTo(a / b, 9)
  })
  it('removes a missed disk before the current moves the raft', () => {
    const p = update(bay, bay.prior, search, 0, 0, false)
    expect(odds(bay, p, at)).toBe(0)
  })
  for (const difficulty of ['calm', 'swell', 'gale'] as const) {
    it('preserves mass and support on ' + difficulty + ' maps', () => {
      for (let seed = 0; seed < 50; seed++) {
        const m = mission(seed, difficulty)
        const round = play(m, [ping, { at: index(10, 9), tool: 'bearing' }, ping, search, search])
        expect(round.over).toBe(true)
        const trail = round.trail!
        for (const [step, p] of round.fields.entries()) {
          expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9)
          expect(p[trail[step]]).toBeGreaterThan(0)
          expect(p.every((v, i) => v >= 0 && (v === 0 || m.cells.has(i)))).toBe(true)
          if (step) expect(distance(trail[step - 1], trail[step])).toBeLessThan(1.42)
        }
        expect(round.found).toBe(distance(trail.at(-1)!, at) <= m.radius)
        expect(play(m, [...round.events, search]).events).toEqual(round.events)
      }
    })
  }
  it('compares a rival with the same hidden starting point and drift sequence', () => {
    const ai = rival(bay)
    const human = play(bay, [...Array(6).fill(ping), search])
    expect(ai.over).toBe(true)
    expect(ai.trail!.slice(0, -1)).toEqual(human.trail!.slice(0, ai.events.length))
    expect(ai.events.length).toBeLessThanOrEqual(7)
  })
})
