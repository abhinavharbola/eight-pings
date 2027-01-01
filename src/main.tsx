import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { Game } from './Game'
import { Icon } from './Icon'
import { load, save } from './preferences'
import './theme.css'
import './style.css'

function seedFromUrl() {
  const value = new URLSearchParams(
    location.protocol === 'file:' ? location.hash.slice(1) : location.search,
  ).get('seed')
  return value && /^\d{1,9}$/.test(value) ? Number(value) : 3
}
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
  const [seed, setSeed] = useState(seedFromUrl)
  const help = useRef<HTMLDialogElement>(null)
  function next() {
    const value = (seed + 1) % 1000000000
    const url = new URL(location.href)
    if (url.protocol === 'file:') {
      location.replace('#seed=' + value)
    } else {
      url.searchParams.set('seed', String(value))
      history.replaceState(null, '', url)
    }
    setSeed(value)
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
        <nav>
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
            New chart
          </button>
        </nav>
      </header>
      <Game key={seed} seed={seed} next={next} />
      <dialog ref={help} aria-labelledby="guide">
        <button className="close" aria-label="Close" onClick={() => help.current?.close()}>
          <Icon name="close" />
        </button>
        <h2 id="guide">How to play</h2>
        <p>
          <strong>1. Survey.</strong> Place up to eight pings inside the dotted boundary. Mint dots
          mark depths of at least 4 m. Coral dots mark shallows. Unmeasured water is an estimate.
        </p>
        <p>
          <strong>2. Check uncertainty.</strong> Purple hatching marks areas with little evidence. SD
          is the estimated standard deviation in metres. The shaded band shows one SD above and below
          the estimate. Shallower water appears higher on the profile.
        </p>
        <p>
          <strong>3. Plot a route.</strong> Place waypoints between the boat and flag. The ship moves
          right one column at a time and can shift one row up or down. A new point in the same column
          replaces the old one.
        </p>
        <p>
          <strong>4. Set sail.</strong> Commit to the dashed line. Every visited point needs at least
          4 m of water. The solid line on the revealed map shows one safe crossing.
        </p>
        <p>
          <strong>Stars.</strong> Earn one for arrival, one for using at most six pings and one for
          taking no more than two extra diagonal steps compared with the shortest safe course.
          Grounding earns zero. Your best rating appears beside the chart name.
        </p>
        <p>
          For keyboard control, focus the chart, move with the arrow keys and press Enter to use the
          selected tool.
        </p>
        <button className="primary" onClick={() => help.current?.close()}>
          Got it
        </button>
      </dialog>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
