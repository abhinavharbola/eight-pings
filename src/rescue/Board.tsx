import { useEffect, useMemo, useRef, useState } from 'react'
import { type Mission, type Tool, W, H, x, y, index, label, odds } from '../engine/rescue/mission'
import { type Round } from '../engine/rescue/filter'
import { UNIT, BW, BH, paint, position, prepare, sx, sy } from './water'

type Props = {
  mission: Mission
  round: Round
  at: number
  select: (at: number) => void
  tool: Tool
  act: (tool: Tool) => void
  step: number
  heat: boolean
}
export const percent = (p: number) =>
  p === 0 ? '0%' : p < 0.01 ? '<1%' : p > 0.99 && p < 0.999999 ? '>99%' : Math.round(p * 100) + '%'

export function Board({ mission: m, round, at, select, act, tool, step, heat }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const relief = useMemo(() => prepare(m), [m])
  const [hover, setHover] = useState(-1)
  const p = round.fields[step]
  const frame = useMemo(() => (heat ? p : new Float64Array(p.length)), [p, heat])
  useEffect(() => {
    paint(canvas.current!, relief, frame)
  }, [relief, frame])
  const review = round.over
  const event = round.events[step - 1]
  const marker = review ? (event?.at ?? m.sightings[0]) : at
  const shown = review ? (event?.tool ?? 'range') : tool
  const target = round.trail?.[step]
  const ring = m.radius * UNIT
  const cursor = m.cells.has(hover) ? hover : marker
  const track = round.trail?.slice(0, step + 1) ?? []
  function locate(e: React.MouseEvent) {
    const r = e.currentTarget.getBoundingClientRect()
    return position((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
  }
  const description = label(marker) + ', ' + percent(odds(m, p, marker)) + ' pickup chance'
  return (
    <div
      className="ocean"
      tabIndex={review ? -1 : 0}
      role="application"
      aria-label={
        review
          ? 'Revealed raft path'
          : 'Rescue chart. ' + description + '. Arrows aim, Enter confirms.'
      }
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') setHover(locate(e))
      }}
      onPointerLeave={() => setHover(-1)}
      onClick={(e) => {
        const c = locate(e)
        if (!review && m.cells.has(c)) select(c)
      }}
      onKeyDown={(e) => {
        if (review) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (!e.repeat) act(tool)
          return
        }
        if (!e.key.startsWith('Arrow')) return
        e.preventDefault()
        let a = x(at),
          b = y(at)
        for (let n = 0; n < W; n++) {
          a += Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
          b += Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
          if (a < 0 || b < 0 || a >= W || b >= H) return
          if (m.cells.has(index(a, b))) {
            select(index(a, b))
            return
          }
        }
      }}
    >
      <canvas ref={canvas} width={BW} height={BH} />
      <svg className="overlay" viewBox={'0 0 ' + BW + ' ' + BH} aria-hidden="true">
        <defs>
          <clipPath id="surveyArea">
            <rect x="26" y="26" width={W * UNIT} height={H * UNIT} />
          </clipPath>
          <radialGradient id="pulse">
            <stop stopColor="#9bffff" stopOpacity="0" />
            <stop offset="1" stopColor="#afffff" stopOpacity=".38" />
          </radialGradient>
        </defs>
        <g clipPath="url(#surveyArea)">
          {!step &&
            m.sightings.map((c, i) => (
              <g key={c} transform={'translate(' + sx(c) + ' ' + sy(c) + ')'}>
                <circle r="38" stroke="#fff6ca" fill="none" strokeDasharray="4 6" strokeWidth="2" />
                <circle r="22" fill="#07243c" stroke="#ffdfa0" strokeWidth="2" />
                <text y="7" fill="#ffdfa0" fontSize="21" textAnchor="middle">
                  {i ? 'B' : 'A'}
                </text>
              </g>
            ))}
          {event && (
            <g key={step} transform={'translate(' + sx(event.at) + ' ' + sy(event.at) + ')'}>
              {event.tool === 'range' ? (
                <>
                  <circle
                    r={UNIT * event.reading}
                    stroke="#a4fffd"
                    strokeDasharray="8 6"
                    fill="none"
                    strokeWidth="3"
                  />
                  <circle className="echo" fill="url(#pulse)" stroke="#b0fffc" r="10" />
                </>
              ) : event.tool === 'bearing' && event.reading !== 8 ? (
                <path
                  transform={'rotate(' + 45 * event.reading + ')'}
                  d="M0 0 1350 -559V559Z"
                  fill="#fff8be26"
                  stroke="#ffe78c"
                  strokeWidth="2"
                />
              ) : (
                <circle
                  r={event.tool === 'rescue' ? ring : 12}
                  stroke={event.reading === 0 ? '#ff9079' : '#7cf4cd'}
                  strokeWidth="3"
                  fill="#fff1"
                />
              )}
            </g>
          )}
          {round.events.slice(0, step).map((a, i) => (
            <g key={i} transform={'translate(' + sx(a.at) + ' ' + sy(a.at) + ')'}>
              <circle
                r="13"
                fill={a.tool === 'rescue' ? '#a34739' : '#082537'}
                stroke="white"
                strokeWidth="1.6"
              />
              <text textAnchor="middle" y="5.5" fill="white" fontSize="16">
                {i + 1}
              </text>
            </g>
          ))}
          {review && target !== undefined ? (
            <>
              <polyline
                points={track.map((i) => sx(i) + ',' + sy(i)).join(' ')}
                stroke="#ffe3a2"
                fill="none"
                strokeWidth="5"
              />
              {track.map((i, n) => (
                <circle key={n} cx={sx(i)} cy={sy(i)} r="6" fill="#ffde93" />
              ))}
              <g transform={'translate(' + sx(target) + ' ' + sy(target) + ') rotate(-18)'}>
                <ellipse rx="24" ry="17" fill="#ff953d" stroke="#112b38" strokeWidth="3" />
                <ellipse
                  rx="21"
                  ry="14"
                  fill="none"
                  stroke="#fffae3"
                  strokeDasharray="9 18"
                  strokeWidth="5"
                />
                <ellipse rx="14" ry="8" fill="#153951" />
                <path d="M-6 0H6" stroke="#fff" strokeWidth="4" />
              </g>
            </>
          ) : (
            <>
              <g transform={'translate(' + sx(marker) + ' ' + sy(marker) + ')'} className="reticle">
                {shown === 'rescue' && (
                  <circle r={ring} fill="#ffb45d33" stroke="#ffd38c" strokeWidth="3" />
                )}
                <circle r="26" stroke="white" strokeWidth="3" fill="#04284330" />
                <path d="M-36 0h17M19 0h17M0-36v17M0 19v17" stroke="white" strokeWidth="3" />
                <circle r="4" fill="white" />
              </g>
              {cursor !== marker && (
                <rect
                  x={sx(cursor) - 17}
                  y={sy(cursor) - 17}
                  width="34"
                  height="34"
                  stroke="white"
                  fill="#fff3"
                  rx="6"
                />
              )}
            </>
          )}
        </g>
      </svg>
    </div>
  )
}
