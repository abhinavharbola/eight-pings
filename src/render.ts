import { cell, col, DRAFT, HEIGHT, MID, row, WIDTH } from './engine/grid'

export const PX = 1100,
  PY = 680
const step = 25,
  left = 50,
  top = 40
export const cx = (i: number) => left + col(i) * step
export const cy = (i: number) => top + row(i) * step

export function locate(x: number, y: number) {
  const a = Math.round((x * PX - left) / step)
  const b = Math.round((y * PY - top) / step)
  return a >= 0 && a < WIDTH && b >= 0 && b < HEIGHT ? cell(a, b) : -1
}

function interpolate(field: Float64Array, x: number, y: number) {
  const a = Math.max(0, Math.min(WIDTH - 1.001, x))
  const b = Math.max(0, Math.min(HEIGHT - 1.001, y))
  const i = cell(Math.floor(a), Math.floor(b))
  const u = a % 1,
    v = b % 1
  return (
    (field[i] * (1 - u) + field[i + 1] * u) * (1 - v) +
    (field[i + WIDTH] * (1 - u) + field[i + WIDTH + 1] * u) * v
  )
}

function noise(x: number, y: number) {
  return Math.sin(1.78 * x + 3.2 * y) + Math.cos(4.8 * x - 2.32 * y) + Math.sin(5.1 * y + 1.2 * x)
}

// Decorative coastlines are fixed and confined to unreachable corners.
function coast() {
  const distance = new Float32Array(PX * PY)
  for (let y = 0; y < PY; y++)
    for (let x = 0; x < PX; x++) {
      const a = (x - left) / step,
        b = (y - top) / step
      const margin = Math.abs(b - MID) - Math.min(a, WIDTH - 1 - a)
      const rough =
        1.4 * noise(a / 4, b / 4) +
        0.45 * noise(a, b) +
        0.22 * noise(a * 2.5, b * 2.5) +
        0.09 * noise(a * 6, b * 6) +
        0.04 * noise(a * 13, b * 13)
      distance[y * PX + x] = Math.min(margin - 1, margin - 5.7 + rough)
    }
  return distance
}
const shore = coast()

export function paint(canvas: HTMLCanvasElement, field: Float64Array, uncertainty: boolean) {
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(PX, PY)
  const palette = uncertainty
    ? [
        [15, 108, 124],
        [27, 92, 129],
        [33, 70, 112],
        [57, 53, 100],
        [84, 60, 110],
      ]
    : [
        [248, 127, 77],
        [209, 149, 99],
        [38, 180, 165],
        [13, 133, 157],
        [7, 75, 119],
        [7, 42, 83],
        [5, 28, 59],
      ]
  for (let y = 0; y < PY; y++)
    for (let x = 0; x < PX; x++) {
      const j = y * PX + x,
        s = shore[j]
      const a = (x - left) / step,
        b = (y - top) / step
      const v = interpolate(field, a, b)
      const level = uncertainty ? 2 * v : v - 1
      const index = Math.max(0, Math.min(palette.length - 1.001, level))
      const k = Math.floor(index),
        t = index - k
      let ink = ((Math.imul(j + 83, 16807) ^ (Math.imul(j, 41389) >>> 5)) & 255) / 25 - 5
      const line = Math.abs(level * 4 - Math.round(level * 4))
      if (line < 0.045 && (uncertainty ? v < 1.96 : Math.abs(v - 4.5) > 0.05)) ink += 21
      if (!uncertainty && Math.abs(v - DRAFT) < 0.018) ink += 58
      if (uncertainty && v > 1.45 && (x + y) % 9 < 2) ink += 13
      const shelf = Math.max(0, Math.min(1, 1 + s / 2.2))
      if (s < 0 && s > -2 && Math.abs((s * 2.8) % 1) < 0.09) ink += 68
      if (s > 0 && (Math.abs(s % 0.62) < 0.07 || s < 0.11)) ink -= 21
      const out = j * 4
      const land =
        s < 0.19
          ? [250, 224, 162]
          : s < 0.5
            ? [154, 183, 125]
            : s < 1.2
              ? [85, 151, 115]
              : s < 2.1
                ? [50, 115, 98]
                : [31, 89, 90]
      if (s > 0.5) ink += 7 * noise(a * 4, b * 4) + ink
      if (s < 0 && !uncertainty) ink += 2 * noise(a / 4, b / 4)
      for (let c = 0; c < 3; c++) {
        const water = palette[k][c] * (1 - t) + palette[k + 1][c] * t
        const tint = s >= 0 ? land[c] : water + shelf * ([82, 235, 211][c] - water)
        image.data[out + c] = tint + ink
      }
      image.data[out + 3] = 255
    }
  ctx.putImageData(image, 0, 0)
  ctx.lineWidth = 1
  ctx.strokeStyle = '#e3ffff3d'
  for (let i = 1; i < 420; i++) {
    const x = (i * 277) % PX,
      y = (i * i * 17 + i * 31) % PY
    if (shore[y * PX + x] > -0.4) continue
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 4, y - 2, x + 8 + (i % 7), y)
    ctx.stroke()
  }
  for (let x = 0; x < WIDTH; x++) {
    const px = left + x * step + 0.5
    ctx.fillStyle = x % 4 === 0 ? '#d2f5ed24' : '#d2f5ed0d'
    ctx.fillRect(px, 0, 1, PY)
  }
  for (let y = 0; y < HEIGHT; y++) {
    ctx.fillStyle = y % 4 === 0 ? '#d2f5ed24' : '#d2f5ed0d'
    ctx.fillRect(0, top + y * step, PX, 1)
  }
  ctx.setLineDash([2, 6])
  ctx.strokeStyle = '#e1f6ed73'
  ctx.beginPath()
  for (const direction of [1, -1]) {
    for (let x = 0; x < WIDTH; x++) {
      const offset = Math.min(MID, x, WIDTH - 1 - x)
      const i = cell(x, MID + direction * offset)
      if (!x) ctx.moveTo(cx(i), cy(i))
      else ctx.lineTo(cx(i), cy(i))
    }
  }
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = '#fffae58a'
  ctx.strokeRect(12.5, 12.5, PX - 25, PY - 25)
  for (let i = 0; i < WIDTH; i++) {
    const x = left + i * step
    ctx.fillStyle = '#fff9e1b0'
    const length = i % 4 === 0 ? 9 : 4
    ctx.fillRect(x, 13, 1, length)
    ctx.fillRect(x, PY - 13, 1, -length)
  }
}
