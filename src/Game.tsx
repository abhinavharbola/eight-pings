import { useCallback, useEffect, useMemo, useState } from 'react'
import { FINISH, PINGS, reachable, START } from './engine/grid'
import { course, edit } from './engine/course'
import { predict, type Reading } from './engine/model'
import { survey } from './engine/survey'
import { rate, PING_TARGET } from './engine/rating'
import { Chart, format, place } from './Chart'
import { Icon } from './Icon'
import { Headland } from './Headland'
import { load, save } from './preferences'

function Stars({ count }: { count: number }) {
  return (
    <div className="stars" role="img" aria-label={count + ' of 3 stars'}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n <= count ? 'earned' : ''}>
          <Icon name="star" />
        </span>
      ))}
    </div>
  )
}

function restore(seed: number, mission: ReturnType<typeof survey>) {
  const readings: Reading[] = []
  try {
    const data = JSON.parse(load('passage:' + seed) ?? '{}')
    if (Array.isArray(data.points) && Array.isArray(data.stops) && data.stops.length <= 39) {
      course(data.stops)
      for (const p of data.points.slice(0, PINGS)) {
        const r = mission.ping(p, readings)
        if (r) readings.push(r)
      }
      return { readings, stops: data.stops as number[] }
    }
  } catch {}
  return { readings: [], stops: [] }
}

export function Game({ seed, next }: { seed: number; next: () => void }) {
  const mission = useMemo(() => survey(seed), [seed])
  const [initial] = useState(() => restore(seed, mission))
  const [readings, setReadings] = useState(initial.readings)
  const [future, setFuture] = useState<number[][]>([])
  const [previous, setPrevious] = useState<string>('')
  const [history, setHistory] = useState<number[][]>([initial.stops])
  const stops = history[history.length - 1]
  const [tool, setTool] = useState<'ping' | 'route'>(
    initial.readings.length === PINGS ? 'route' : 'ping',
  )
  const [message, setMessage] = useState('')
  const [phase, setPhase] = useState<'planning' | 'sailing' | 'review'>('planning')
  const planning = phase === 'planning'
  const sailing = phase === 'sailing'
  const model = useMemo(() => predict(readings), [readings])
  const result = useMemo(() => (planning ? null : mission.cross(stops)), [planning, mission, stops])
  const score = result && rate(result, readings.length)
  const hit = result?.hit
  const remaining = PINGS - readings.length
  const bestKey = 'best:' + seed
  const [best, setBest] = useState(() => Number(load(bestKey)) || 0)
  const stars = score?.stars ?? 0
  const dock = useCallback(() => {
    setPhase('review')
    if (stars > best) {
      setBest(stars)
      save(bestKey, String(stars))
    }
  }, [best, bestKey, stars])

  useEffect(() => {
    save('passage:' + seed, JSON.stringify({ points: readings.map((r) => r.at), stops }))
  }, [readings, stops, seed])
  function change(updated: number[]) {
    setHistory([...history.slice(-79), updated])
    setFuture([])
    setMessage('')
  }
  function rewind() {
    if (!readings.length || !result) return
    setPrevious(
      hit === undefined
        ? 'Previous crossing succeeded.'
        : 'Previously grounded at ' + place(hit) + '.',
    )
    setReadings(readings.slice(0, -1))
    setPhase('planning')
    setMessage('')
    setTool('ping')
  }
  function canUse(at: number) {
    return (
      planning &&
      (tool === 'ping'
        ? at !== START && at !== FINISH && !readings.some((r) => r.at === at) && remaining > 0
        : edit(stops, at) !== null)
    )
  }
  function act(at: number) {
    if (!planning) return
    setMessage('')
    if (!reachable(at)) return setMessage('Choose a point inside the dotted survey area.')
    if (tool === 'ping') {
      const reading = mission.ping(at, readings)
      if (!reading) return setMessage('Already surveyed. Try a different spot.')
      setReadings([...readings, reading])
      if (remaining === 1) setTool('route')
    } else {
      const updated = edit(stops, at)
      if (!updated) return setMessage('Turn more gradually or remove a nearby waypoint.')
      change(updated)
    }
  }

  function reset() {
    setFuture([])
    setPrevious('')
    setReadings([])
    setHistory([[]])
    setPhase('planning')
    setTool('ping')
    setMessage('')
  }
  const title = planning
    ? 'Kestrel Sound'
    : sailing
      ? 'Underway'
      : hit === undefined
        ? 'Safe passage'
        : 'Ran aground'
  return (
    <main>
      <Chart
        key={phase === 'review' ? 'review' : 'active'}
        model={model}
        readings={readings}
        stops={stops}
        result={phase === 'review' ? result : null}
        canUse={canUse}
        act={act}
        target={sailing ? (hit ?? FINISH) : undefined}
        onDock={dock}
      />
      <aside>
        <div className="hero">
          <Headland />
          <div className="chart-id">Chart {String(seed).padStart(4, '0')}</div>
        </div>
        <div className="panel">
          <div className="heading">
            <h1 aria-live="polite">{title}</h1>
            {!sailing && <Stars count={planning ? best : stars} />}
          </div>
          {planning ? (
            <>
              <p>
                Reach the flag. Your ship needs at least <strong>4 m</strong> of water all the way to
                port.
              </p>
              <div className="budget">
                <Icon name="sonar" />
                <b>Sonar pings</b>
                <strong>
                  {remaining} <small>/ {PINGS}</small>
                </strong>
              </div>
              <div className="meter">
                {Array.from({ length: PINGS }, (_, i) => (
                  <i key={i} className={i < remaining ? 'lit' : ''} />
                ))}
              </div>
              <div className="tools">
                <button
                  disabled={!remaining}
                  aria-pressed={tool === 'ping'}
                  onClick={() => {
                    setTool('ping')
                    setMessage('')
                  }}
                >
                  <Icon name="sonar" />
                  Ping
                </button>
                <button
                  aria-pressed={tool === 'route'}
                  onClick={() => {
                    setTool('route')
                    setMessage('')
                  }}
                >
                  <Icon name="route" />
                  Plot route
                </button>
              </div>
              <p role="status" className={'tip' + (message ? ' warning' : '')}>
                {message ||
                  (tool === 'ping'
                    ? readings.length
                      ? 'Check the shaded band below the chart. Ping where it crosses the 4 m line.'
                      : 'Tap the chart to measure depth. Try the middle of your route first.'
                    : 'Tap to add a waypoint. Tap it again to remove it. Keep turns gradual.')}
              </p>
              <div className="edits">
                <button
                  disabled={history.length <= 1}
                  onClick={() => {
                    setFuture([...future, stops])
                    setHistory(history.slice(0, -1))
                    setMessage('')
                  }}
                >
                  <Icon name="undo" />
                  Undo
                </button>
                <button
                  disabled={!future.length}
                  onClick={() => {
                    setHistory([...history, future[future.length - 1]])
                    setFuture(future.slice(0, -1))
                    setMessage('')
                  }}
                >
                  Redo
                </button>
                <button
                  disabled={!stops.length}
                  onClick={() => {
                    change([])
                    setMessage('')
                  }}
                >
                  <Icon name="reset" />
                  Clear route
                </button>
              </div>
              {previous && <p className="comparison">{previous} Try a different last ping.</p>}
              <button className="primary" onClick={() => setPhase('sailing')}>
                <Icon name="ship" />
                Set sail
                <Icon name="next" />
              </button>
            </>
          ) : sailing ? (
            <>
              <p>Following your plotted route to port.</p>
              <button className="secondary" onClick={dock}>
                Skip crossing
                <Icon name="next" />
              </button>
            </>
          ) : (
            result &&
            score && (
              <>
                <p>
                  {hit === undefined
                    ? 'The shallowest point on your route was ' + format(result.minimum) + '.'
                    : 'Your ship grounded at ' +
                      place(hit) +
                      '. Depth was ' +
                      format(result.sea[hit]) +
                      ', below the 4 m minimum.'}
                </p>
                <div className="objectives">
                  {[
                    [score.arrived, 'Reach port safely'],
                    [score.efficient, 'Use ' + PING_TARGET + ' pings or fewer'],
                    [score.direct, 'Stay close to the shortest safe route'],
                  ].map(([earned, label]) => (
                    <div key={String(label)} className={earned ? 'earned' : ''}>
                      <Icon name="star" />
                      {label}
                    </div>
                  ))}
                </div>
                <div className="key">
                  <span>Your course</span>
                  <span>Safe course</span>
                </div>
                <p className="tip">
                  You used {readings.length} of {PINGS} pings.{' '}
                  {best
                    ? 'Personal best of ' + best + '/3 stars.'
                    : 'Try the mint route on your next attempt.'}
                </p>
                <button className="primary" onClick={next}>
                  Next chart
                  <Icon name="next" />
                </button>
                {previous && <p className="comparison">{previous}</p>}
                {readings.length > 0 && (
                  <button className="secondary" onClick={rewind}>
                    <Icon name="undo" />
                    Move last ping
                  </button>
                )}
                <button className="secondary" onClick={reset}>
                  <Icon name="reset" />
                  Retry chart
                </button>
              </>
            )
          )}
        </div>
      </aside>
    </main>
  )
}
