import { load, save } from '../preferences'
import { type Mission, type Move, canPlay, POWER } from '../engine/rescue/mission'
import { play } from '../engine/rescue/filter'

export const keyOf = (m: Mission) => 'distress-v1:' + m.level + ':' + m.seed

export function loadMoves(m: Mission): Move[] {
  try {
    const parsed = JSON.parse(load(keyOf(m)) ?? '[]')
    if (
      !Array.isArray(parsed) ||
      parsed.length > POWER ||
      parsed.some((a) => !a || typeof a.tool !== 'string' || !canPlay(m, POWER, a))
    )
      return []
    const history = play(m, parsed)
    return history.events.map(({ at, tool }) => ({ at, tool }))
  } catch {
    return []
  }
}

export function record(m: Mission, moves: Move[]) {
  save(keyOf(m), JSON.stringify(moves))
}
