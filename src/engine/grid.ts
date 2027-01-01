export const WIDTH = 41
export const HEIGHT = 25
export const SIZE = WIDTH * HEIGHT
export const MID = Math.floor(HEIGHT / 2)
export const DRAFT = 4
export const PINGS = 8
export const PORT_DEPTH = 7
export const MEAN = 4.5
export const SIGMA = 2
export const SCALE = 5

export const cell = (x: number, y: number) => y * WIDTH + x
export const col = (i: number) => i % WIDTH
export const row = (i: number) => Math.floor(i / WIDTH)
export const START = cell(0, MID)
export const FINISH = cell(WIDTH - 1, MID)

export function reachable(i: number) {
  return (
    Number.isInteger(i) &&
    i >= 0 &&
    i < SIZE &&
    Math.abs(row(i) - MID) <= Math.min(col(i), WIDTH - 1 - col(i))
  )
}

export function correlation(a: number, b: number) {
  const d2 = (col(a) - col(b)) ** 2 + (row(a) - row(b)) ** 2
  return Math.exp(-d2 / (2 * SCALE ** 2))
}
