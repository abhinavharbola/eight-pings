import { useEffect, useMemo, useState } from 'react'
import { Icon } from '../Icon'
import { load, save } from '../preferences'
import {
  COST,
  LEVELS,
  POWER,
  mission,
  label,
  directions,
  odds,
  canPlay,
  type Level,
  type Tool,
  index,
} from '../engine/rescue/mission'
import { play, type Event, type Round } from '../engine/rescue/filter'
import { recommend, rival } from '../engine/rescue/rival'
import { Board, percent } from './Board'
import { Flight } from './Flight'
import { cue } from './cues'
import { record, loadMoves, keyOf } from './session'
import './rescue.css'

const types = Object.keys(COST) as Tool[]
const names = { range: 'Ping', bearing: 'Bearing', rescue: 'Rescue' }
function Drift({ direction }: { direction: number }) {
  return (
    <strong>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M1 8h13m-6-6 6 6-6 6"
          transform={`rotate(${direction * 45} 8 8)`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
      {directions[direction]}
    </strong>
  )
}

function describe(e: Event) {
  if (e.tool === 'rescue') return e.reading ? 'Crew aboard' : 'Empty search area'
  if (e.tool === 'range') return 'Range ≈ ' + e.reading + ' cells'
  return e.reading === 8 ? 'Direct contact' : 'Bearing ' + directions[e.reading]
}

function outcome(r: Round) {
  return r.found ? 'Saved · ' + r.power + ' left' : 'Missed'
}
const audioIcons = {
  on: <path d="M3 9h4l5-4v14l-5-4H3Zm13-2q5 5 0 10m3-13q8 8 0 16" />,
  off: <path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m-6 0 6-6" />,
}

type Props = {
  seed: number
  level: Level
  choose: (level: Level) => void
  next: () => void
}

export function Rescue({ seed, level, choose, next }: Props) {
  const m = useMemo(() => mission(seed, level), [seed, level])
  const [moves, setMoves] = useState(() => loadMoves(m))
  const round = useMemo(() => play(m, moves), [m, moves])
  const [aim, setAim] = useState(index(13, 8))
  const [tool, setTool] = useState<Tool>('range')
  const [heat, setHeat] = useState(true)
  const [sound, setSound] = useState(() => load('sound') === 'on')
  const [hint, setHint] = useState('')
  const [auto, setAuto] = useState(false)
  const [other, setOther] = useState(false)
  const [frame, setFrame] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [best, setBest] = useState(() => load('best:' + keyOf(m)))
  const ai = useMemo(() => (round.over ? rival(m) : null), [round.over, m])
  const viewing = other && ai ? ai : round
  const step = frame ?? viewing.events.length
  const event = viewing.events[step - 1]
  const power = round.power
  const selected = canPlay(m, power, { tool, at: aim }) ? tool : 'rescue'
  const chance = odds(m, round.belief, aim)
  const wind = m.tide[step]
  const last = round.events.at(-1)
  const forecast = event?.drift
    ? 'The raft may have drifted ' + directions[m.tide[step - 1]] + '. The map includes this drift.'
    : ''
  const compare = ai ? Number(round.found) * (1 + round.power) - Number(ai.found) * (1 + ai.power) : 0
  useEffect(() => {
    if (!auto) return
    const handle = setTimeout(() => {
      if (step >= viewing.events.length) setAuto(false)
      else setFrame(step + 1)
    }, 1000)
    return () => clearTimeout(handle)
  }, [auto, step, viewing])
  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => setBusy(false), 300)
    return () => clearTimeout(id)
  }, [busy])

  function select(i: number) {
    setAim(i)
    setHint('')
  }
  function arm(t: Tool) {
    if (canPlay(m, power, { at: aim, tool: t })) {
      setTool(t)
      setHint('')
    }
  }
  function act(t: Tool) {
    const action = { tool: t, at: aim }
    if (round.over || busy || !canPlay(m, power, action)) return
    const updated = [...moves, action]
    const result = play(m, updated)
    if (sound) cue(t === 'rescue' ? (result.found ? 'found' : 'miss') : t)
    record(m, updated)
    setMoves(updated)
    setBusy(true)
    setHint('')
    if (result.found && (best === null || result.power > Number(best))) {
      setBest(String(result.power))
      save('best:' + keyOf(m), String(result.power))
    }
  }
  function retry() {
    setAuto(false)
    setFrame(null)
    setOther(false)
    setTool('range')
    select(index(13, 8))
    setMoves([])
    record(m, [])
  }
  function suggest() {
    const move = recommend(m, round)
    setAim(move.at)
    setTool(move.tool)
    setHint(
      move.tool === 'range'
        ? 'Try pinging here to separate likely locations.'
        : 'This circle gives you the best pickup odds.',
    )
  }
  function go(n: number) {
    setAuto(false)
    setFrame(n)
  }
  function switchTrack(value: boolean) {
    setOther(value)
    setAuto(false)
    setFrame(null)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.repeat ||
        round.over ||
        document.querySelector('dialog[open]')
      )
        return
      const t = types[Number(e.key) - 1]
      if (t) arm(t)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const conditions = (
    <div className="seas" role="group" aria-label="Sea conditions">
      {(Object.keys(LEVELS) as Level[]).map((l) => (
        <button key={l} aria-pressed={level === l} onClick={() => choose(l)}>
          {LEVELS[l].name}
        </button>
      ))}
    </div>
  )
  return (
    <main className="rescue">
      <section className="chart">
        <div className="instruments">
          <button className="overlay-toggle" aria-pressed={heat} onClick={() => setHeat(!heat)}>
            <Icon name="layers" />
            Heatmap
          </button>
          <span>
            {round.over ? 'Replay ' + step + '/' + viewing.events.length : 'Turn ' + (step + 1)}{' '}
            <b>·</b> {round.over ? 'Raft ' + label(viewing.trail![step]) : 'Aim ' + label(aim)}
          </span>
          <span className="current">
            {round.over ? (
              other ? (
                'Rival'
              ) : (
                'You'
              )
            ) : (
              <>
                Drift <Drift direction={wind} />
              </>
            )}
          </span>
          <button
            className="audio"
            aria-label={sound ? 'Mute sonar' : 'Enable sonar sounds'}
            title={sound ? 'Mute sonar' : 'Enable sonar sounds'}
            onClick={() => {
              if (!sound) cue('range')
              setSound(!sound)
              save('sound', sound ? 'off' : 'on')
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {sound ? audioIcons.on : audioIcons.off}
            </svg>
          </button>
        </div>
        <Board
          mission={m}
          round={viewing}
          at={aim}
          select={select}
          tool={selected}
          act={act}
          step={step}
          heat={heat}
        />
        <div className="radio">
          <div className="radio-line">
            <div className="signal-bars" aria-hidden="true">
              {[8, 17, 24, 12, 20, 32, 18, 9, 20, 12, 6].map((h, i) => (
                <i key={i} style={{ height: h, animationDelay: i * 0.09 + 's' }} />
              ))}
            </div>
            <div role="status">
              <b>{event ? label(event.at) + ' · ' + describe(event) : 'Mayday from ' + m.crew}</b>
              <p>
                {!event
                  ? 'Two sightings, A and B. Gold shows the likeliest areas.'
                  : round.over
                    ? 'Raft at ' +
                      label(viewing.trail![step - 1]) +
                      ' before the action. Pickup odds ' +
                      percent(event.chance) +
                      ' at ' +
                      label(event.at) +
                      ' · ' +
                      event.power +
                      ' power left.'
                    : forecast}
              </p>
            </div>
          </div>
          {!round.over ? (
            <div className="radio-log" aria-label="Recent readings">
              {round.events.length === 0 ? (
                <span>Signal strength</span>
              ) : (
                round.events.slice(-3).map((e, n) => (
                  <span key={n}>
                    {label(e.at)} ·{' '}
                    {e.tool === 'range'
                      ? '≈' + e.reading
                      : e.tool === 'bearing'
                        ? (directions[e.reading] ?? 'Here')
                        : 'Miss'}
                  </span>
                ))
              )}
              {heat && (
                <div className="gradient-key">
                  Low
                  <i />
                  High
                </div>
              )}
            </div>
          ) : (
            <div className="playback">
              <button
                onClick={() => {
                  if (!auto && step >= viewing.events.length) setFrame(0)
                  setAuto(!auto)
                }}
              >
                {auto ? 'Pause' : 'Replay'}
              </button>
              <input
                type="range"
                min="0"
                max={viewing.events.length}
                value={step}
                aria-label="Review turn"
                onChange={(e) => go(Number(e.target.value))}
              />
              <span>
                {step} / {viewing.events.length}
              </span>
            </div>
          )}
        </div>
      </section>
      <aside>
        <div className="hero">
          <Flight />
          <div className="chart-id">SOS · {String(seed).padStart(4, '0')}</div>
        </div>
        <div className="panel">
          <div className="heading">
            <h1>{round.over ? (round.found ? 'Crew rescued' : 'Signal lost') : m.area}</h1>
          </div>
          {round.over && ai ? (
            <>
              <p>
                {round.found
                  ? 'You found ' + m.crew + ' with ' + power + ' power left.'
                  : 'Your last pickup missed the raft at ' + label(round.trail!.at(-1)!) + '.'}{' '}
                {compare > 0
                  ? 'You beat the rival.'
                  : compare < 0
                    ? 'The rival wins.'
                    : 'Tie with the rival.'}
              </p>
              {conditions}
              <div className="result-list">
                {[round, ai].map((r, i) => (
                  <button key={i} aria-pressed={other === !!i} onClick={() => switchTrack(!!i)}>
                    <strong>{i ? 'Rival' : 'You'}</strong>
                    {outcome(r)}
                    <Icon name="next" />
                  </button>
                ))}
              </div>
              <p className="tip">
                Select a run and scrub the replay to follow the raft. The rival picks informative
                pings before attempting a pickup.
              </p>
              <button className="primary" onClick={next}>
                Next rescue
                <Icon name="next" />
              </button>
              <button className="secondary" onClick={retry}>
                <Icon name="reset" />
                Retry mission
              </button>
            </>
          ) : (
            <>
              <p>
                Find the drifting crew of <strong>{m.crew}</strong>. Each action can move the raft.
              </p>
              {conditions}
              <div className="budget">
                <Icon name="sonar" />
                <b>Power left</b>
                <strong>
                  {power} <small>/ {POWER}</small>
                </strong>
              </div>
              <div className="meter">
                {Array.from({ length: POWER }, (_, i) => (
                  <i key={i} className={i < power ? 'lit' : ''} />
                ))}
              </div>
              <div className="toolbelt">
                {types.map((t, n) => (
                  <button
                    key={t}
                    disabled={!canPlay(m, power, { at: aim, tool: t })}
                    aria-pressed={selected === t}
                    onClick={() => arm(t)}
                    title={'Shortcut ' + (n + 1)}
                  >
                    <Icon name={t === 'range' ? 'sonar' : t === 'bearing' ? 'route' : 'ship'} />
                    {names[t]}
                    <small>{COST[t]} power</small>
                  </button>
                ))}
              </div>
              <p className="tip" role="status">
                {hint ||
                  (selected === 'range'
                    ? 'Aim on the map, then ping. The ring estimates distance to the raft.'
                    : selected === 'bearing'
                      ? 'Aim on the map to learn which direction the signal comes from.'
                      : 'Move the circle over the strongest signal. A miss costs two power.')}
              </p>
              <div className="chance">
                <span>Pickup at {label(aim)}</span>
                <b>{percent(chance)}</b>
                <button onClick={suggest}>Hint</button>
              </div>
              <button className="primary" disabled={busy} onClick={() => act(selected)}>
                {selected === 'range'
                  ? 'Ping ' + label(aim)
                  : selected === 'bearing'
                    ? 'Take bearing'
                    : 'Send rescue'}
                <Icon name="next" />
              </button>
              <div className="reserve">
                {best !== null
                  ? 'Best rescue · ' + best + ' power left'
                  : power <= 3
                    ? 'Last pickup available'
                    : last?.tool === 'rescue'
                      ? 'Missed. Aim again before the signal fades.'
                      : '2 power reserved for rescue'}
              </div>
            </>
          )}
        </div>
      </aside>
    </main>
  )
}
