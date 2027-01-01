import { course } from './course'
import { DRAFT, FINISH, PINGS, reachable, START } from './grid'
import type { Reading } from './model'
import { generate } from './terrain'

export function survey(seed: number) {
  const { sea, solution } = generate(seed)
  return {
    ping(at: number, readings: readonly Reading[]): Reading | null {
      if (
        !reachable(at) ||
        at === START ||
        at === FINISH ||
        readings.length >= PINGS ||
        readings.some((r) => r.at === at)
      )
        return null
      return { at, depth: sea[at] }
    },
    cross(stops: readonly number[]) {
      const path = course(stops)
      const hit = path.find((i) => sea[i] < DRAFT)
      const minimum = Math.min(...path.map((i) => sea[i]))
      return { path, hit, minimum, sea, solution }
    },
  }
}

export type Crossing = ReturnType<ReturnType<typeof survey>['cross']>
