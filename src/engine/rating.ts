import { row } from './grid'
import type { Crossing } from './survey'

export const PING_TARGET = 6
export const EXTRA_STEPS = 2

function diagonals(path: readonly number[]) {
  return path.reduce((count, at, i) => count + Number(i > 0 && row(path[i - 1]) !== row(at)), 0)
}

export function rate(result: Crossing, pings: number) {
  const arrived = result.hit === undefined
  const detour = diagonals(result.path) - diagonals(result.solution)
  const efficient = arrived && pings <= PING_TARGET
  const direct = arrived && detour <= EXTRA_STEPS
  const stars = Number(arrived) + Number(efficient) + Number(direct)
  return { arrived, efficient, direct, stars }
}
