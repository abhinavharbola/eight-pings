import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { Game } from './Game'
import { Icon } from './Icon'
import { load, save } from './preferences'
import './theme.css'
import './style.css'

import { Rescue } from './rescue/Rescue'
import { Guide } from './rescue/Guide'
import { address, dailySeed, initialDestination, visit, type Destination } from './navigation'
import './navigation.css'

function App() {
  const [dark, setDark] = useState(() => {
    const theme = load('theme')
    return theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  })
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#08141f' : '#eef4f5')
  }, [dark])
  const [destination, setDestination] = useState(initialDestination)
  const { mode, seed, level } = destination
  const [entry, setEntry] = useState('')
  const [copied, setCopied] = useState(false)
  const help = useRef<HTMLDialogElement>(null)
  const picker = useRef<HTMLDialogElement>(null)
  const rescue = mode === 'rescue'
  const [today, setToday] = useState(() => dailySeed())
  const [recent, setRecent] = useState<Destination[]>([])
  useEffect(() => {
    const list = visit(destination, load('recent'))
    save('recent', JSON.stringify(list))
    setRecent(list.slice(1))
  }, [destination])
  useEffect(() => {
    function navigate() {
      setDestination(initialDestination())
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  function go(change: Partial<Destination>) {
    const updated = { ...destination, ...change }
    setDestination(updated)
    picker.current?.close()
    const url = address(updated)
    if (url.protocol === 'file:') location.replace(url.hash)
    else history.replaceState(null, '', url)
  }
  function next() {
    go({ seed: (seed + 1) % 1000000000 })
  }
  function openPicker() {
    setToday(dailySeed())
    setEntry(String(seed))
    setCopied(false)
    picker.current?.showModal()
  }
  const share = location.protocol === 'file:' ? address(destination).hash : address(destination).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(share)
      setCopied(true)
    } catch {
      picker.current?.querySelector<HTMLInputElement>('[readonly]')?.select()
    }
  }
  return (
    <>
      <header>
        <div className="brand">
          <svg
            viewBox="0 0 44 44"
            width="39"
            height="39"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2.7"
            aria-hidden="true"
          >
            <path d="M3 25a19 19 0 1 1 38 0M10 21a12 12 0 0 1 24 0" />
            <path d="M5 30q6-6 17-1t17-1M9 37q5-5 13-1t12-1" />
            <path fill="currentColor" stroke="none" d="M14 25 22 12l8 13-8-3Z" />
          </svg>
          Eight Pings
        </div>
        <div className="modes" role="group" aria-label="Game mode">
          <button aria-pressed={rescue} onClick={() => go({ mode: 'rescue' })}>
            <Icon name="sonar" />
            Rescue
          </button>
          <button aria-pressed={!rescue} onClick={() => go({ mode: 'passage' })}>
            <Icon name="ship" />
            Passage
          </button>
        </div>
        <nav>
          <button
            className="missions"
            onClick={openPicker}
            aria-label="Mission picker"
            title="Daily challenge and mission codes"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="none"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 2v6M17 2v6M3 11h18M8 15h3v2H8z" />
            </svg>
            <span>{rescue && level === 'swell' && seed === today ? 'Daily' : 'Missions'}</span>
          </button>
          <button
            className="theme"
            title={dark ? 'Light mode' : 'Dark mode'}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            onClick={() => {
              save('theme', dark ? 'light' : 'dark')
              setDark(!dark)
            }}
          >
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
          <button className="help" aria-label="How to play" onClick={() => help.current?.showModal()}>
            <Icon name="help" />
            <span>How to play</span>
          </button>
          <button onClick={next}>
            <Icon name="shuffle" />
            {rescue ? 'New rescue' : 'New chart'}
          </button>
        </nav>
      </header>
      {rescue ? (
        <Rescue
          key={seed + level}
          seed={seed}
          next={next}
          level={level}
          choose={(l) => go({ level: l })}
        />
      ) : (
        <Game key={seed} seed={seed} next={next} />
      )}
      <dialog className="picker" ref={picker} aria-labelledby="picker-title">
        <button className="close" aria-label="Close" onClick={() => picker.current?.close()}>
          <Icon name="close" />
        </button>
        <h2 id="picker-title">Missions</h2>
        <p>The daily rescue uses the same Swell map worldwide until midnight UTC.</p>
        <button
          className="primary"
          onClick={() => go({ mode: 'rescue', seed: dailySeed(), level: 'swell' })}
        >
          Play daily rescue <Icon name="next" />
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (/^\d{1,9}$/.test(entry)) go({ seed: Number(entry) })
          }}
        >
          <label htmlFor="seed">{rescue ? 'Rescue · ' + level : 'Passage'} · Chart number</label>
          <div>
            <input
              id="seed"
              inputMode="numeric"
              required
              pattern="[0-9]{1,9}"
              maxLength={9}
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
            />
            <button>Open</button>
          </div>
        </form>
        <label htmlFor="share">Share current mission</label>
        <div>
          <input readOnly id="share" value={share} onFocus={(e) => e.currentTarget.select()} />
          <button onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
        </div>
        <p>
          {location.protocol === 'file:'
            ? 'Append this code to the address of your local game file. '
            : 'Links keep the same mode and seed. '}
          Progress stays on this browser.
        </p>
        {recent.length > 0 && (
          <section className="recents">
            <h3>Recently played</h3>
            {recent.map((d) => (
              <button key={d.mode + d.seed + d.level} onClick={() => go(d)}>
                <Icon name={d.mode === 'rescue' ? 'sonar' : 'ship'} />
                {d.mode === 'rescue' ? 'Rescue · ' + d.level : 'Passage'}
                <span>#{d.seed}</span>
              </button>
            ))}
          </section>
        )}
      </dialog>
      <dialog ref={help} aria-labelledby="guide">
        <button className="close" aria-label="Close" onClick={() => help.current?.close()}>
          <Icon name="close" />
        </button>
        <h2 id="guide">How to play</h2>
        {rescue ? (
          <Guide />
        ) : (
          <>
            <p>
              <strong>1. Survey.</strong> Place up to eight pings inside the dotted boundary. Mint
              dots mark depths of at least 4 m. Coral dots mark shallows. Unmeasured water is an
              estimate.
            </p>
            <p>
              <strong>2. Check uncertainty.</strong> Purple hatching marks areas with little evidence.
              SD is the estimated standard deviation in metres. The shaded band shows one SD above and
              below the estimate. Shallower water appears higher on the profile.
            </p>
            <p>
              <strong>3. Plot a route.</strong> Place waypoints between the boat and flag. The ship
              moves right one column at a time and can shift one row up or down. A new point in the
              same column replaces the old one.
            </p>
            <p>
              <strong>4. Set sail.</strong> Commit to the dashed line. Every visited point needs at
              least 4 m of water. The solid line on the revealed map shows one safe crossing.
            </p>
            <p>
              <strong>Stars.</strong> Earn one for arrival, one for using at most six pings and one
              for taking no more than two extra diagonal steps compared with the shortest safe course.
              Grounding earns zero. Your best rating appears beside the chart name.
            </p>
            <p>
              For keyboard control, focus the chart, move with the arrow keys and press Enter to use
              the selected tool.
            </p>
            <p>
              Route edits can be undone or redone. After a crossing, Move last ping lets you test a
              different reading on the same seabed.
            </p>
          </>
        )}
        <button className="primary" onClick={() => help.current?.close()}>
          Got it
        </button>
      </dialog>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
