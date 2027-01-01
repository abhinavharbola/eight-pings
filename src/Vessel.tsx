import { useEffect, useRef } from 'react'
import { cx, cy } from './render'

type Props = { path: number[]; target?: number; onDock?: () => void }

export function Vessel({ path, target, onDock }: Props) {
  const boat = useRef<SVGGElement>(null)
  const route = path.join(',')
  useEffect(() => {
    const cells = route.split(',').map(Number)
    const node = boat.current!
    const stop = target === undefined ? 0 : cells.indexOf(target)
    if (stop <= 0 || !onDock) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDock()
      return
    }
    const start = performance.now()
    let frame: number
    function move(now: number) {
      const t = Math.max(0, Math.min(stop, (now - start) / 83))
      const n = Math.min(stop - 1, Math.floor(t))
      const a = cells[n],
        b = cells[n + 1]
      const dx = cx(b) - cx(a),
        dy = cy(b) - cy(a)
      const turn = (Math.atan2(dy, dx) * 180) / Math.PI
      node.setAttribute(
        'transform',
        'translate(' +
          (cx(a) + dx * (t - n)) +
          ' ' +
          (cy(a) + dy * (t - n)) +
          ') rotate(' +
          turn +
          ')',
      )
      if (t < stop) frame = requestAnimationFrame(move)
      else onDock?.()
    }
    frame = requestAnimationFrame(move)
    return () => cancelAnimationFrame(frame)
  }, [route, target, onDock])
  return (
    <g ref={boat} transform={'translate(' + cx(path[0]) + ' ' + cy(path[0]) + ')'} className="vessel">
      <path
        d="M12-10Q-20-25-59-29M12 10Q-20 25-59 29M-16-4-58-9M-16 4-58 9"
        fill="none"
        stroke="#ccfff6"
        opacity=".7"
        strokeWidth="2"
      />
      <path
        d="M-24-12H6Q22-11 33 0Q22 11 6 12H-24Z"
        fill="#fdf5d7"
        stroke="#032536"
        strokeWidth="3"
      />
      <path d="M-19-8H5Q21-6 28 0Q21 6 5 8H-19Z" fill="#ff9954" />
      <rect
        x="-9"
        y="-9"
        width="18"
        height="18"
        rx="3"
        fill="#12354c"
        stroke="white"
        strokeWidth="2"
      />
      <path d="M-3-6H4V6H-3Z" fill="#96ece4" />
      <path d="M13-6 17 0 13 6" stroke="#fff9e7" strokeWidth="2" fill="none" />
    </g>
  )
}
