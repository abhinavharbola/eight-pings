import { W, H, index, x, y, type Mission } from '../engine/rescue/mission'

export const UNIT = 36,
  MARGIN = 26,
  BW = W * UNIT + MARGIN * 2,
  BH = H * UNIT + MARGIN * 2
export const sx = (i: number) => MARGIN + (x(i) + 0.5) * UNIT
export const sy = (i: number) => MARGIN + (y(i) + 0.5) * UNIT

export function position(a: number, b: number) {
  const u = Math.floor((a * BW - MARGIN) / UNIT),
    v = Math.floor((b * BH - MARGIN) / UNIT)
  return u < 0 || u >= W || v < 0 || v >= H ? -1 : index(u, v)
}

export function prepare(m: Mission) {
  const relief = new Float32Array(BW * BH)
  for (let j = 0; j < BH; j++)
    for (let i = 0; i < BW; i++) {
      const a = (i - MARGIN) / UNIT - 0.5,
        b = (j - MARGIN) / UNIT - 0.5
      const ripple =
        (Math.cos(12 * a - 11 * b) + Math.sin(18 * b + 3 * a) + Math.sin(34 * a + 42 * b)) * 0.055
      relief[j * BW + i] = m.coast(a, b) + ripple
    }
  return relief
}

const colors = [
  [6, 29, 54],
  [8, 65, 96],
  [4, 107, 129],
  [13, 155, 149],
  [81, 197, 159],
  [231, 218, 120],
  [255, 168, 64],
]
const rock = [
  [247, 215, 146],
  [142, 181, 122],
  [65, 142, 111],
  [24, 94, 89],
  [17, 73, 77],
]
export function paint(canvas: HTMLCanvasElement, relief: Float32Array, p: Float64Array) {
  const ctx = canvas.getContext('2d')!,
    frame = ctx.createImageData(BW, BH)
  const peak = Math.max(1e-8, ...p)
  for (let j = 0; j < BH; j++)
    for (let i = 0; i < BW; i++) {
      const n = j * BW + i
      const d = relief[n]
      const a = Math.min(W - 1.00001, Math.max(0, (i - MARGIN) / UNIT - 0.5))
      const b = Math.min(H - 1.00001, Math.max(0, (j - MARGIN) / UNIT - 0.5))
      const u = a % 1,
        v = b % 1,
        k = index(Math.floor(a), Math.floor(b))
      const value =
        ((p[k] * (1 - u) + p[k + 1] * u) * (1 - v) + (p[k + W] * (1 - u) + p[k + W + 1] * u) * v) /
        peak
      const strength = Math.min(5.9999, 6 * Math.sqrt(value))
      const z = Math.floor(strength),
        f = strength - z
      const edge = Math.pow(Math.max(0, 1 - Math.max(0, d) / 1.8), 2)
      const land = rock[d > -0.14 ? 0 : d > -0.32 ? 1 : d > -0.65 ? 2 : d > -1.05 ? 3 : 4]
      const grain = ((Math.imul(n, 7919) ^ (Math.imul(n + 41, 541) >>> 4)) & 255) / 255 - 0.5
      let tone = grain * (d < 0 ? 28 : 7)
      if (d < 0) tone += Math.sin(d * 27) * 6
      if (d > 0 && d < 1.36 && d % 0.35 < 0.035) tone += 46
      if (value > 0.015 && Math.abs(strength * 1.75 - Math.round(strength * 1.75)) < 0.026) tone += 29
      for (let c = 0; c < 3; c++) {
        const sea = colors[z][c] * (1 - f) + colors[z + 1][c] * f
        frame.data[4 * n + c] = (d < 0 ? land[c] : sea + edge * ([64, 208, 192][c] - sea)) + tone
      }
      frame.data[4 * n + 3] = 255
    }
  ctx.putImageData(frame, 0, 0)
  ctx.fillStyle = '#a1eced22'
  for (let i = 0; i <= W; i++) ctx.fillRect(MARGIN + UNIT * i, MARGIN, 1, BH - 2 * MARGIN)
  for (let i = 0; i <= H; i++) ctx.fillRect(MARGIN, MARGIN + UNIT * i, BW - 2 * MARGIN, 1)
  ctx.strokeStyle = '#bde5f268'
  ctx.strokeRect(MARGIN + 0.5, MARGIN + 0.5, W * UNIT, H * UNIT)
  ctx.fillStyle = '#01192e9e'
  ctx.fillRect(0, 0, BW, MARGIN)
  ctx.fillRect(0, BH - MARGIN, BW, MARGIN)
  ctx.fillRect(0, MARGIN, MARGIN, BH - MARGIN * 2)
  ctx.fillRect(BW - MARGIN, MARGIN, MARGIN, BH - MARGIN * 2)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 15px monospace'
  ctx.fillStyle = '#d7edf4'
  for (let n = 0; n < W; n++) for (const h of [14, BH - 12]) ctx.fillText(String(n + 1), sx(n), h)
  for (let n = 0; n < H; n++)
    for (const w of [13, BW - 13]) ctx.fillText(String.fromCharCode(65 + n), w, sy(index(0, n)))
}
