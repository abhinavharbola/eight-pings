import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { Game } from './Game'
import { Icon } from './Icon'
import './style.css'

function seedFromUrl() {
  const value = new URLSearchParams(
    location.protocol === 'file:' ? location.hash.slice(1) : location.search,
  ).get('seed')
  return value && /^\d{1,9}$/.test(value) ? Number(value) : 3
}
function App() {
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
            viewBox="0 0 40 40"
            width="39"
            height="39"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <circle cx="20" cy="20" r="18" />
            <path d="M3 22q4-5 10-1t11 0 12-1M6 28q4-5 10-1t10 0 8-1M9 16Q19 1 29 16M15 16Q19 10 23 16" />
          </svg>
          Eight Pings
        </div>
        <nav>
          <button onClick={() => help.current?.showModal()}>
            <Icon name="help" />
            How to play
          </button>
          <button onClick={next}>
            <Icon name="reset" />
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
          is the estimated standard deviation in metres. Ping doubtful parts of your route.
        </p>
        <p>
          <strong>3. Plot a route.</strong> Place waypoints between the arrow and flag. The ship moves
          right one column at a time and can shift one row up or down. A new point in the same column
          replaces the old one.
        </p>
        <p>
          <strong>4. Set sail.</strong> Commit to the dashed line. Every visited point needs at least
          4 m of water. The solid line on the revealed map shows one safe crossing.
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
