import { describe, expect, it } from 'vitest'
import { address, dailySeed, initialDestination, visit, type Destination } from '../src/navigation'

const d: Destination = { mode: 'rescue', seed: 3, level: 'swell' }

describe('Mission picker', () => {
  for (const base of ['https://example.org/eight-pings/', 'file:///Downloads/play.html']) {
    it('round trips challenge links and preserves legacy chart numbers on ' + base, () => {
      const prefix = base.startsWith('file:') ? '#' : '?'
      expect(initialDestination(new URL(base))).toEqual(d)
      expect(initialDestination(new URL(base + prefix + 'seed=0'))).toEqual({
        ...d,
        mode: 'passage',
        seed: 0,
      })
      expect(initialDestination(new URL(base + prefix + 'seed=-1&level=other'))).toEqual(d)
      const gale = { ...d, seed: 999999999, level: 'gale' } as const
      const url = address(gale, new URL(base))
      expect(url.href).toMatch(base + prefix)
      expect(initialDestination(url)).toEqual(gale)
    })
  }
  it('rolls over at UTC midnight', () => {
    expect(dailySeed(new Date('2027-01-01T05:29:59+05:30'))).toBe(20261231)
    expect(dailySeed(new Date('2027-01-01T05:30:00+05:30'))).toBe(20270101)
  })
  it('deduplicates visits, preserves distinct rescue levels and caps history', () => {
    const p: Destination = { ...d, mode: 'passage' }
    expect(visit(d, 'broken')).toEqual([d])
    expect(visit(d, JSON.stringify([null, {}, d, p, { ...d, level: 'gale' }]))).toEqual([
      d,
      p,
      { ...d, level: 'gale' },
    ])
    expect(visit(p, JSON.stringify([{ ...p, level: 'calm' }]))).toEqual([p])
    const list = Array.from({ length: 20 }, (_, i) => ({ ...d, seed: i + 10 }))
    expect(visit(d, JSON.stringify(list))).toEqual([d, ...list.slice(0, 5)])
  })
})
