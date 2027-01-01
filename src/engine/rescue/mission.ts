import { random } from '../terrain'

export const W = 27,
  H = 17
export const index = (x: number, y: number) => x + W * y
export const x = (at: number) => at % W
export const y = (at: number) => Math.floor(at / W)
export const label = (at: number) => String.fromCharCode(65 + y(at)) + (x(at) + 1)
export const distance = (a: number, b: number) => Math.hypot(x(a) - x(b), y(a) - y(b))
export const directions = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
export const COST = { range: 1, bearing: 2, rescue: 2 }
export const LEVELS = {
  calm: { name: 'Calm', radius: 2.5, drift: 0.25, noise: 0.1 },
  swell: { name: 'Swell', radius: 2, drift: 0.53, noise: 0.2 },
  gale: { name: 'Gale', radius: 1.5, drift: 0.75, noise: 0.3 },
}
export type Level = keyof typeof LEVELS
export type Tool = keyof typeof COST
export type Move = { tool: Tool; at: number }
export const POWER = 8
const fleets = ['Petrel', 'Lark', 'Aurora', 'Marlin', 'Cormorant', 'Tern', 'Vega', 'Albatross']
const regions = [
  'Kestrel Sound',
  'Mora Strait',
  'North Reach',
  'Lantern Bay',
  'Cape Meridian',
  'Orca Channel',
]
export function mission(seed: number, level: Level) {
  const rng = random(seed)
  const phase = rng() * Math.PI * 2
  const islands = [
    [-1, -1, 5 + rng() * 4],
    [W, 0, 4 + rng() * 3],
    [-1, H, 4 + rng() * 3],
    [W, H, 5 + rng() * 3],
    [7 + Math.round(rng() * 12), rng() < 0.5 ? -1 : H, 1 + rng() * 2],
  ]
  function coast(a: number, b: number) {
    let m = Infinity
    for (const [u, v, r] of islands) m = Math.min(m, Math.hypot((a - u) * 0.82, (b - v) * 1.13) - r)
    return (
      m +
      0.49 * Math.sin(1.34 * a + phase + b) +
      0.32 * Math.cos(1.83 * b - a) +
      0.18 * Math.sin(3 * a + 4.2 * b)
    )
  }
  const water = Array.from({ length: W * H }, (_, i) => i).filter((i) => coast(x(i), y(i)) > 0.15)
  const cells = new Set(water)
  const sighting = () => {
    const possible = water.filter((i) => x(i) >= 4 && x(i) < W - 4 && y(i) >= 3 && y(i) < H - 3)
    return possible[Math.floor(rng() * possible.length)]
  }
  const a = sighting()
  const b = water.filter((i) => distance(a, i) > 7 && distance(a, i) < 15 && y(i) > 2 && y(i) < H - 3)
  const alt = b[Math.floor(rng() * b.length)] ?? sighting()
  const prior = new Float64Array(W * H)
  for (const i of water)
    prior[i] =
      Math.exp(-((distance(i, a) / 4) ** 2)) + 0.8 * Math.exp(-((distance(i, alt) / 3.8) ** 2))
  const sum = prior.reduce((a, b) => a + b, 0)
  const wind = Math.floor(rng() * 8)
  const tide = Array.from(
    { length: POWER },
    (_, n) => (wind + Math.floor(n / 2) * (level === 'gale' ? 2 : 1)) % 8,
  )
  return {
    seed,
    level,
    ...LEVELS[level],
    water,
    cells,
    coast,
    tide,
    sightings: [a, alt],
    prior: prior.map((v) => v / sum),
    crew: fleets[seed % fleets.length],
    area: regions[(seed + 3) % regions.length],
  }
}
export type Mission = ReturnType<typeof mission>

export function odds(m: Mission, weights: Float64Array, at: number) {
  let mass = 0
  for (const i of m.water) if (distance(i, at) <= m.radius) mass += weights[i]
  return Math.min(1, mass)
}

export function sector(from: number, to: number) {
  if (from === to) return 8
  return (Math.round((4 * Math.atan2(y(to) - y(from), x(to) - x(from))) / Math.PI) + 8) % 8
}

export function canPlay(m: Mission, power: number, move: Move) {
  return (
    !!move &&
    Object.hasOwn(COST, move.tool) &&
    m.cells.has(move.at) &&
    power >= COST[move.tool] + (move.tool === 'rescue' ? 0 : COST.rescue)
  )
}
