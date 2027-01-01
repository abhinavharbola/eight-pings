import { cell, col, DRAFT, FINISH, HEIGHT, reachable, row, SIZE, START, WIDTH } from './grid'

export function course(stops: readonly number[]) {
  const points = [START, ...stops, FINISH]
  const path = [START]
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1],
      b = points[k]
    const dx = col(b) - col(a),
      dy = row(b) - row(a)
    if (!reachable(b) || dx <= 0 || Math.abs(dy) > dx) {
      throw new RangeError('Unreachable waypoint')
    }
    for (let step = 1; step <= dx; step++) {
      path.push(cell(col(a) + step, Math.round(row(a) + (dy * step) / dx)))
    }
  }
  return path
}

export function edit(stops: readonly number[], at: number) {
  if (!reachable(at) || at === START || at === FINISH) return null
  const rest = stops.filter((p) => col(p) !== col(at))
  if (stops.includes(at)) return rest
  if ([START, ...rest, FINISH].some((p) => Math.abs(row(p) - row(at)) > Math.abs(col(p) - col(at))))
    return null
  return [...rest, at].sort((a, b) => col(a) - col(b))
}

// Only generation and post-crossing review may use the fully surveyed route.
export function safeRoute(sea: Float64Array) {
  if (sea.length !== SIZE || !(sea[START] >= DRAFT)) return null
  const distance = new Float64Array(SIZE).fill(Infinity)
  const prev = new Int32Array(SIZE)
  distance[START] = 0
  for (let x = 1; x < WIDTH; x++) {
    for (let y = 0; y < HEIGHT; y++) {
      const i = cell(x, y)
      if (!reachable(i) || !(sea[i] >= DRAFT)) continue
      for (const dy of [0, -1, 1]) {
        if (y + dy < 0 || y + dy >= HEIGHT) continue
        const parent = cell(x - 1, y + dy)
        const d = distance[parent] + Math.abs(dy)
        if (d < distance[i]) {
          distance[i] = d
          prev[i] = parent
        }
      }
    }
  }
  if (!Number.isFinite(distance[FINISH])) return null
  const path = [FINISH]
  while (path[0] !== START) path.unshift(prev[path[0]])
  return path
}
