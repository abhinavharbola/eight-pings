import { random } from '../terrain'
import {
  COST,
  POWER,
  W,
  H,
  canPlay,
  distance,
  sector,
  odds,
  index,
  x,
  y,
  type Mission,
  type Move,
} from './mission'

function normalize(p: Float64Array) {
  const mass = p.reduce((sum, v) => sum + v, 0)
  if (!(mass > 0)) throw new Error('Impossible observation')
  return p.map((v) => v / mass)
}

function sample(p: Float64Array, u: number) {
  let last = 0
  for (let i = 0; i < p.length; i++) {
    if (p[i] > 0) last = i
    if ((u -= p[i]) < 0) return i
  }
  return last
}

function push(m: Mission, i: number, dir: number) {
  const a = x(i) + Math.round(Math.cos((dir * Math.PI) / 4))
  const b = y(i) + Math.round(Math.sin((dir * Math.PI) / 4))
  const to = index(a, b)
  return a >= 0 && a < W && b >= 0 && b < H && m.cells.has(to) ? to : i
}

// The same transition kernel drives the hidden raft and the public forecast.
function transitions(m: Mission, i: number, dir: number) {
  return [
    [i, 1 - m.drift],
    [push(m, i, dir), m.drift * 0.6],
    [push(m, i, dir + 1), m.drift * 0.2],
    [push(m, i, dir - 1), m.drift * 0.2],
  ]
}

export function update(
  m: Mission,
  prior: Float64Array,
  move: Move,
  reading: number,
  turn: number,
  drift: boolean,
) {
  const next = new Float64Array(W * H)
  for (const i of m.water) {
    const d = distance(move.at, i)
    const error = Math.abs(reading - Math.round(d))
    const likelihood =
      move.tool === 'range'
        ? error === 0
          ? 1 - (reading === 0 ? 1 : 2) * m.noise
          : error === 1
            ? m.noise
            : 0
        : move.tool === 'bearing'
          ? Number(sector(move.at, i) === reading)
          : Number(Number(d <= m.radius) === reading)
    const mass = prior[i] * likelihood
    if (!mass) continue
    if (drift) for (const [j, w] of transitions(m, i, m.tide[turn])) next[j] += mass * w
    else next[i] += mass
  }
  return normalize(next)
}

export type Event = Move & { reading: number; chance: number; power: number; drift: boolean }
export function play(m: Mission, actions: readonly Move[]) {
  const events: Event[] = []
  const fields = [m.prior]
  let power = POWER,
    found = false,
    belief = m.prior
  const rng = random(m.seed ^ 0x38f172)
  const route = [sample(m.prior, rng())]
  for (const action of actions) {
    if (found || !canPlay(m, power, action)) break
    const { at, tool } = action
    const pos = route.at(-1)!
    const d = distance(at, pos)
    const roll = rng()
    const reading =
      tool === 'bearing'
        ? sector(at, pos)
        : tool === 'rescue'
          ? Number(d <= m.radius)
          : Math.max(0, Math.round(d) + (roll < m.noise ? -1 : roll >= 1 - m.noise ? 1 : 0))
    found = tool === 'rescue' && reading === 1
    power -= COST[tool]
    const drift = !found && power >= COST.rescue
    const turn = events.length
    events.push({ at, tool, reading, chance: odds(m, belief, at), power, drift })
    belief = update(m, belief, action, reading, turn, drift)
    fields.push(belief)
    let next = pos
    if (drift) {
      let u = rng()
      for (const [i, v] of transitions(m, pos, m.tide[turn]))
        if ((u -= v) < 0) {
          next = i
          break
        }
    }
    route.push(next)
  }
  const over = found || power < COST.rescue
  return { events, belief, fields, power, found, over, trail: over ? route : null }
}
export type Round = ReturnType<typeof play>
