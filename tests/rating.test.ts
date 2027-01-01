import { expect, it } from 'vitest'
import { cell, MID } from '../src/engine/grid'
import { rate } from '../src/engine/rating'
import { survey } from '../src/engine/survey'
import { course } from '../src/engine/course'

it('gives no stars for grounding even with a short course and spare pings', () => {
  expect(rate(survey(3).cross([]), 0).stars).toBe(0)
})

it('scores the ping target independently of the route bonus', () => {
  const clear = survey(4).cross([])
  expect(rate(clear, 6).stars).toBe(3)
  expect(rate(clear, 7).stars).toBe(2)
})

it('allows two extra diagonal steps relative to the best safe crossing', () => {
  const clear = survey(4).cross([])
  const detour = (rows: number) => ({ ...clear, path: course([cell(20, MID + rows)]) })
  expect(rate(detour(1), 8).stars).toBe(2)
  expect(rate(detour(2), 8).stars).toBe(1)
})

it('awards the route bonus when detours are required for survival', () => {
  const game = survey(3)
  const { solution } = game.cross([])
  expect(rate(game.cross(solution.slice(1, -1)), 8).direct).toBe(true)
})
