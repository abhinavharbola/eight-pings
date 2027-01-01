import { useMemo, useState } from 'react'
import { FINISH, PINGS, reachable, START } from './engine/grid'
import { edit } from './engine/course'
import { predict, type Reading } from './engine/model'
import { survey } from './engine/survey'
import { Chart, format, place } from './Chart'
import { Icon } from './Icon'

export function Game({ seed, next }: { seed: number; next: () => void }) {
  const mission = useMemo(() => survey(seed), [seed])
  const [readings, setReadings] = useState<Reading[]>([])
  const [stops, setStops] = useState<number[]>([])
  const [tool, setTool] = useState<'ping' | 'route'>('ping')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const model = useMemo(() => predict(readings), [readings])
  const result = useMemo(() => (done ? mission.cross(stops) : null), [done, mission, stops])
  const hit = result?.hit
  const remaining = PINGS - readings.length

  function canUse(at: number) {
    return tool === 'ping'
      ? at !== START && at !== FINISH && !readings.some((r) => r.at === at) && remaining > 0
      : edit(stops, at) !== null
  }
  function act(at: number) {
    if (done) return
    setMessage('')
    if (!reachable(at)) return setMessage('Choose a point inside the dotted survey area.')
    if (tool === 'ping') {
      const r = mission.ping(at, readings)
      if (!r)
        return setMessage(
          remaining ? 'Already surveyed. Choose a new point.' : 'Out of pings. Plot your course.',
        )
      setReadings([...readings, r])
      if (remaining === 1) setTool('route')
    } else {
      const updated = edit(stops, at)
      if (updated === null) return setMessage('Turn more gradually or remove a nearby waypoint.')
      setStops(updated)
    }
  }

  function reset() {
    setReadings([])
    setStops([])
    setDone(false)
    setTool('ping')
    setMessage('')
  }

  return (
    <main>
      <Chart
        key={String(done)}
        model={model}
        readings={readings}
        stops={stops}
        result={result}
        canUse={canUse}
        act={act}
      />
      <aside>
        <div className="eyebrow">Chart {String(seed).padStart(4, '0')}</div>
        <h1>{result ? (hit === undefined ? 'Safe passage' : 'Ran aground') : 'Kestrel Sound'}</h1>
        <p>
          {result ? (
            hit === undefined ? (
              'You reached port. The shallowest point on your course was ' +
              format(result.minimum) +
              '.'
            ) : (
              'You hit shallow water at ' +
              place(hit) +
              ' with only ' +
              format(result.sea[hit]) +
              ' of depth.'
            )
          ) : (
            <>
              Get to port with eight sonar pings. Your ship needs <strong>4 m of water</strong> along
              the entire route.
            </>
          )}
        </p>
        <div className="budget">
          <b>{done ? 'Pings used' : 'Pings left'}</b>
          <strong>
            {done ? readings.length : remaining} <small>/ {PINGS}</small>
          </strong>
        </div>
        <div className="meter">
          {Array.from({ length: PINGS }, (_, i) => (
            <i key={i} className={i < (done ? readings.length : remaining) ? 'lit' : ''} />
          ))}
        </div>
        {!result ? (
          <>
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
                  ? 'Tap the chart to measure depth. Each ping updates the estimated seabed.'
                  : 'Tap to add a waypoint. Tap it again to remove it. Keep turns gradual.')}
            </p>
            <button
              className="primary"
              onClick={() => {
                setDone(true)
              }}
            >
              <Icon name="ship" />
              Set sail
              <Icon name="next" />
            </button>
            <button
              className="secondary"
              disabled={!stops.length}
              onClick={() => {
                setStops([])
                setMessage('')
              }}
            >
              <Icon name="reset" />
              Clear route
            </button>
          </>
        ) : (
          <>
            <div className="key">
              <span>Your route</span>
              <span>Safe route</span>
            </div>
            <p className="tip">
              Trace the solid line to see a safe crossing. Inspect the chart for actual depths.
            </p>
            <button className="primary" onClick={next}>
              New chart
              <Icon name="next" />
            </button>
            <button className="secondary" onClick={reset}>
              <Icon name="reset" />
              Retry chart
            </button>
          </>
        )}
      </aside>
    </main>
  )
}
