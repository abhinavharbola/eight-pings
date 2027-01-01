import {
  cell,
  col,
  correlation,
  FINISH,
  MEAN,
  PORT_DEPTH,
  row,
  SIGMA,
  SIZE,
  START,
  WIDTH,
} from './grid'
import { safeRoute } from './course'

export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let a = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    a ^= a + Math.imul(a ^ (a >>> 7), 61 | a)
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296
  }
}

// Both axes share the same length scale, so the shorter axis reuses this factor.
function cholesky() {
  const l = Array.from({ length: WIDTH }, () => new Float64Array(WIDTH))
  for (let i = 0; i < WIDTH; i++) {
    for (let j = 0; j <= i; j++) {
      let v = correlation(i, j) + (i === j ? 1e-9 : 0)
      for (let k = 0; k < j; k++) v -= l[i][k] * l[j][k]
      l[i][j] = i === j ? Math.sqrt(v) : v / l[j][j]
    }
  }
  return l
}

const factor = cholesky()

function draw(next: () => number) {
  const z = new Float64Array(SIZE),
    temp = new Float64Array(SIZE),
    sea = new Float64Array(SIZE)
  for (let i = 0; i < SIZE; i++) {
    z[i] = Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())
  }
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j <= col(i); j++) temp[i] += factor[col(i)][j] * z[cell(j, row(i))]
    for (let j = 0; j <= row(i); j++) sea[i] += factor[row(i)][j] * temp[cell(col(i), j)]
    sea[i] = MEAN + SIGMA * sea[i]
  }
  const a = PORT_DEPTH - sea[START],
    b = PORT_DEPTH - sea[FINISH],
    c = correlation(START, FINISH)
  for (let i = 0; i < SIZE; i++) {
    sea[i] +=
      ((a - c * b) * correlation(i, START) + (b - c * a) * correlation(i, FINISH)) / (1 - c * c)
  }
  return sea
}

export function generate(seed: number) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Invalid seed')
  const next = random(seed)
  for (let attempt = 0; attempt < 100; attempt++) {
    const sea = draw(next)
    const solution = safeRoute(sea)
    if (solution) return { sea, solution }
  }
  throw new Error('Could not find a navigable crossing')
}
