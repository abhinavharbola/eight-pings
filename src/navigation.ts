import type { Level } from './engine/rescue/mission'

export type Mode = 'rescue' | 'passage'
export type Destination = { seed: number; mode: Mode; level: Level }

export function initialDestination(url = new URL(location.href)): Destination {
  const params = new URLSearchParams(url.protocol === 'file:' ? url.hash.slice(1) : url.search)
  const raw = params.get('seed')
  const valid = raw && /^\d{1,9}$/.test(raw)
  const level = params.get('level')
  return {
    seed: valid ? Number(raw) : 3,
    mode: params.get('mode') === 'passage' || (!params.has('mode') && valid) ? 'passage' : 'rescue',
    level: level === 'calm' || level === 'gale' ? level : 'swell',
  }
}

export function address(d: Destination, url = new URL(location.href)) {
  const params = new URLSearchParams({ mode: d.mode, seed: String(d.seed), level: d.level })
  if (url.protocol === 'file:') url.hash = params.toString()
  else url.search = params.toString()
  return url
}

export function dailySeed(date = new Date()) {
  return Number(date.toISOString().slice(0, 10).replaceAll('-', ''))
}

function isDestination(item: Destination) {
  return (
    item &&
    Number.isInteger(item.seed) &&
    item.seed >= 0 &&
    item.seed < 1e9 &&
    (item.mode === 'passage' || item.mode === 'rescue') &&
    (item.level === 'calm' || item.level === 'swell' || item.level === 'gale')
  )
}

export function visit(d: Destination, stored: string | null): Destination[] {
  try {
    const list: Destination[] = JSON.parse(stored ?? '[]')
    const previous = list.filter(
      (item) =>
        isDestination(item) &&
        (item.mode !== d.mode ||
          item.seed !== d.seed ||
          (d.mode === 'rescue' && item.level !== d.level)),
    )
    return [d, ...previous.slice(0, 5)]
  } catch {
    return [d]
  }
}
