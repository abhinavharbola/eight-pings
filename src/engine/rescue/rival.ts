import { distance, odds, type Mission, type Move } from './mission'
import { play, type Round } from './filter'

export function recommend(m: Mission, round: Round): Move {
  let choice = -1,
    chance = -1
  for (const at of m.water) {
    const p = odds(m, round.belief, at)
    if (p > chance) {
      chance = p
      choice = at
    }
  }
  if (round.power <= 2 || chance >= 0.68) return { tool: 'rescue', at: choice }
  // Favor probes with a wide distribution of possible replies.
  let best = -Infinity
  for (const at of m.water) {
    const bins = new Float64Array(40)
    for (const i of m.water) {
      const p = round.belief[i]
      if (!p) continue
      const r = Math.round(distance(at, i)) + 1
      bins[Math.max(1, r - 1)] += p * m.noise
      bins[r] += p * (1 - 2 * m.noise)
      bins[r + 1] += p * m.noise
    }
    let entropy = 0
    for (const v of bins) if (v) entropy -= v * Math.log2(v)
    if (entropy > best) {
      choice = at
      best = entropy
    }
  }
  return { tool: 'range', at: choice }
}

export function rival(m: Mission) {
  const moves: Move[] = []
  let round = play(m, moves)
  while (!round.over) {
    moves.push(recommend(m, round))
    round = play(m, moves)
  }
  return round
}
