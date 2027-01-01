import { correlation, FINISH, MEAN, PINGS, PORT_DEPTH, reachable, SIGMA, SIZE, START } from './grid'

export type Reading = Readonly<{ at: number; depth: number }>
export type Field = { depth: Float64Array; uncertainty: Float64Array }

export function predict(readings: readonly Reading[]): Field {
  if (readings.length > PINGS) throw new RangeError('Ping budget exceeded')
  const depth = new Float64Array(SIZE).fill(MEAN)
  const variance = new Float64Array(SIZE).fill(1)
  const factors: Float64Array[] = []
  const seen = new Set<number>()
  const ports = [START, FINISH].map((at) => ({ at, depth: PORT_DEPTH }))

  for (const { at, depth: value } of [...ports, ...readings]) {
    if (!reachable(at) || seen.has(at) || !Number.isFinite(value)) {
      throw new RangeError('Invalid or repeated reading')
    }
    seen.add(at)

    // Condition on one observation using the previous covariance factors.
    const gain = new Float64Array(SIZE)
    const scale = Math.sqrt(variance[at] + 1e-9)
    const residual = (value - depth[at]) / scale
    for (let i = 0; i < SIZE; i++) {
      let cov = correlation(i, at)
      for (const f of factors) cov -= f[i] * f[at]
      gain[i] = cov / scale
      depth[i] += gain[i] * residual
      variance[i] = Math.max(0, variance[i] - gain[i] ** 2)
    }
    factors.push(gain)
  }
  return { depth, uncertainty: variance.map((v) => SIGMA * Math.sqrt(v)) }
}
