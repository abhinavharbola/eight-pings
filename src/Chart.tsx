import { Profile } from './Profile'
import { Vessel } from './Vessel'
import { Icon } from './Icon'
import './chart.css'
import { useEffect, useRef, useState } from 'react'
import { cell, col, DRAFT, FINISH, HEIGHT, MID, reachable, row, START, WIDTH } from './engine/grid'
import { course } from './engine/course'
import type { Field, Reading } from './engine/model'
import type { Crossing } from './engine/survey'
import { cx, cy, locate, paint, PX, PY } from './render'

function Compass() {
  return (
    <g transform="translate(977 109) scale(.87)" stroke="#fbf2d5" fill="none" opacity=".94">
      <circle r="71" fill="#082134" stroke="none" opacity=".62" />
      <circle r="39" />
      <circle r="34" />
      {Array.from({ length: 32 }, (_, i) => (
        <path key={i} transform={'rotate(' + i * 11.25 + ')'} d="M0-39v5" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={'rotate(' + i * 45 + ') scale(' + (i % 2 ? 0.52 : 1) + ')'}>
          <path d="M0-50 6 0H-6Z" fill="#173b4c" />
          <path d="M0-50 6 0H0Z" fill="#fff7df" />
        </g>
      ))}
      <text y="-57" fill="#fff7df" stroke="none" textAnchor="middle" fontSize="17">
        N
      </text>
    </g>
  )
}

const points = (path: number[]) => path.map((i) => cx(i) + ',' + cy(i)).join(' ')
export const format = (v: number) => (v < 4 && v >= 3.95 ? '<4' : v.toFixed(1)) + ' m'
export const place = (i: number) => 'C' + (col(i) + 1) + ' · R' + (row(i) + 1)

type ChartProps = {
  model: Field
  readings: Reading[]
  stops: number[]
  result: Crossing | null
  canUse: (at: number) => boolean
  act: (at: number) => void
  target?: number
  onDock?: () => void
}

export function Chart({ model, readings, stops, result, canUse, act, target, onDock }: ChartProps) {
  const done = !!result
  const hit = result?.hit
  const [layer, setLayer] = useState<'depth' | 'uncertainty'>('depth')
  const [cursor, setCursor] = useState(-1)
  const canvas = useRef<HTMLCanvasElement>(null)
  const path = course(stops)
  const field = result?.sea ?? model[layer]
  const inspect = reachable(cursor)
  const canEdit = inspect && !done && target === undefined && canUse(cursor)
  useEffect(() => {
    paint(canvas.current!, field, layer === 'uncertainty' && !done)
  }, [field, layer, done])

  function locateEvent(e: React.MouseEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    return locate((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
  }

  const last = readings.at(-1)
  const reading = inspect ? cursor : last?.at
  return (
    <section className="chart">
      <div className="chart-bar">
        {done ? (
          <b>Seabed revealed</b>
        ) : (
          <div className="switch">
            {(['depth', 'uncertainty'] as const).map((key) => (
              <button key={key} aria-pressed={layer === key} onClick={() => setLayer(key)}>
                <Icon name={key === 'depth' ? 'waves' : 'layers'} />
                {key === 'depth' ? 'Depth' : 'Uncertainty'}
              </button>
            ))}
          </div>
        )}
        <div className="readout" aria-live="polite">
          {reading === undefined ? (
            'Select a point to inspect depth'
          ) : (
            <>
              {place(reading)}
              <span>
                {result
                  ? 'Actual'
                  : readings.some((r) => r.at === reading) || reading === START || reading === FINISH
                    ? 'Measured'
                    : 'Estimate'}{' '}
                {format((result?.sea ?? model.depth)[reading])}
              </span>
              {!result && <span>SD {format(model.uncertainty[reading])}</span>}
            </>
          )}
        </div>
        <div className="legend">
          {!done && layer === 'uncertainty' ? 'Low' : 'Shallow'}
          <span className={!done && layer === 'uncertainty' ? 'scale uncertain' : 'scale'} />
          {!done && layer === 'uncertainty' ? 'High' : 'Deep'}
        </div>
      </div>
      <div
        className={target !== undefined ? 'map sailing' : 'map'}
        tabIndex={0}
        role="application"
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible'))
            setCursor((i) => (reachable(i) ? i : cell(20, MID)))
        }}
        onBlur={() => setCursor(-1)}
        aria-label="Nautical chart. Move with arrow keys. Press Enter to use the selected tool."
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') setCursor(locateEvent(e))
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setCursor(-1)
        }}
        onClick={(e) => {
          const at = locateEvent(e)
          setCursor(at)
          act(at)
        }}
        onKeyDown={(e) => {
          const i = inspect ? cursor : cell(20, MID)
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            act(i)
            return
          }
          if (!e.key.startsWith('Arrow')) return
          e.preventDefault()
          const x = Math.max(
            0,
            Math.min(
              WIDTH - 1,
              col(i) + Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
            ),
          )
          const y = row(i) + Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
          const radius = Math.min(MID, x, WIDTH - 1 - x)
          setCursor(cell(x, Math.max(MID - radius, Math.min(HEIGHT - 1, MID + radius, y))))
        }}
      >
        <canvas ref={canvas} width={PX} height={PY} />
        <svg className="overlay" viewBox={'0 0 ' + PX + ' ' + PY} aria-hidden="true">
          <Compass />
          {!readings.length && !done && (
            <text className="region" x="550" y="122">
              KESTREL SOUND
            </text>
          )}
          {result && <polyline points={points(result.solution)} className="safe" />}
          <polyline points={points(path)} className="course" />
          {!done && target === undefined && (
            <g className="radar">
              {[52, 82, 112].map((r) => (
                <circle key={r} r={r} />
              ))}
              <path
                d="M0 0 101-48A112 112 0 0 1 112 0Z"
                fill="#9afbe9"
                fillOpacity=".16"
                stroke="none"
              />
            </g>
          )}
          {stops.map((i) => (
            <circle
              key={i}
              cx={cx(i)}
              cy={cy(i)}
              r="8"
              stroke="#183940"
              strokeWidth="2"
              fill="#ffca75"
            />
          ))}
          {done ? (
            <circle cx="50" cy="340" r="10" stroke="white" strokeWidth="3" fill="#0d4352" />
          ) : (
            <Vessel path={path} target={target} onDock={onDock} />
          )}
          <g transform="translate(1050 340)">
            <circle r="30" fill="#ffe4a0" opacity=".25" />
            <circle r="22" fill="#112e45" stroke="#ffda93" strokeWidth="2" />
            <path d="M-6 13V-12" stroke="white" strokeWidth="3" />
            <path d="M-5-12 13-6-5 1Z" fill="#ffb14b" />
          </g>
          <g className="ports">
            <text x="53" y="394">
              START
            </text>
            <text x="1044" y="394">
              PORT
            </text>
          </g>
          {readings.map(({ at, depth }, index) => (
            <g key={at} transform={'translate(' + cx(at) + ' ' + cy(at) + ')'}>
              {index === readings.length - 1 && !done && <circle className="pulse" r="12" />}
              <circle
                r="9"
                fill={depth < DRAFT ? '#fc8067' : '#79f2db'}
                stroke="#06293e"
                strokeWidth="3"
              />
              {(!inspect || cursor === at || Math.abs(col(cursor) - col(at)) > 2) &&
                !done &&
                !readings
                  .slice(index + 1)
                  .some(
                    (r) => Math.abs(col(r.at) - col(at)) <= 2 && Math.abs(row(r.at) - row(at)) <= 1,
                  ) && (
                  <text className="measure" y={row(at) === 0 ? 35 : -18}>
                    {format(depth)}
                  </text>
                )}
            </g>
          ))}
          {hit !== undefined && (
            <path
              transform={'translate(' + cx(hit) + ' ' + cy(hit) + ')'}
              d="M-12-12 12 12M-12 12 12-12"
              stroke="#ff6747"
              strokeWidth="9"
            />
          )}
          {inspect && target === undefined && (
            <circle
              cx={cx(cursor)}
              cy={cy(cursor)}
              r="14"
              fill="none"
              stroke={canEdit ? 'white' : '#ffa27d'}
              strokeWidth="2"
            />
          )}
        </svg>
      </div>
      <Profile model={model} actual={result?.sea} path={path} cursor={inspect ? cursor : -1} />
    </section>
  )
}
