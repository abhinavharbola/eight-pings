import { col, DRAFT, WIDTH } from './engine/grid'
import type { Field } from './engine/model'

type Props = {
  model: Field
  path: number[]
  actual?: Float64Array
  cursor: number
}

export function Profile({ model, path, actual, cursor }: Props) {
  const x = (index: number) => (1000 * index) / (WIDTH - 1)
  const depth = actual ?? model.depth
  const high = Math.max(8, ...path.map((i) => depth[i] + (actual ? 0 : model.uncertainty[i])))
  const low = Math.min(0, ...path.map((i) => depth[i] - (actual ? 0 : model.uncertainty[i])))
  const y = (d: number) => 4 + ((d - low) / (high - low)) * 68
  const trace = (offset: number) =>
    path.map((i, n) => x(n) + ',' + y(depth[i] + offset * model.uncertainty[i]))
  const first = path.findIndex((i) => depth[i] < DRAFT)
  const uncertain = !actual && path.some((i) => depth[i] - model.uncertainty[i] < DRAFT)
  const focus = cursor < 0 ? first : col(cursor)
  const at = path[focus]
  return (
    <div className="profile">
      <div className="profile-head">
        <b>{actual ? 'Actual depth' : 'Route forecast'}</b>
        {!actual && <span className="band-key">±1 SD</span>}
        <span className={first >= 0 ? 'risk' : ''}>
          {first >= 0
            ? (actual ? 'Grounding' : 'Shallow water') + ' · C' + (first + 1)
            : actual
              ? 'Clear crossing'
              : uncertain
                ? 'Depth uncertain'
                : 'Likely clear'}
        </span>
      </div>
      <div className="plot">
        <span style={{ top: (y(DRAFT) / 76) * 100 + '%' }}>4 m</span>
        <svg
          viewBox="0 0 1000 76"
          preserveAspectRatio="none"
          role="img"
          aria-label="Depth along the course from start to port. The dashed line marks the minimum depth."
        >
          <rect width="1000" height={y(DRAFT)} fill="var(--coral)" opacity=".075" />
          {!actual && (
            <polygon
              points={[...trace(-1), ...trace(1).reverse()].join(' ')}
              fill="var(--glow)"
              opacity=".22"
            />
          )}
          <line
            x2="1000"
            y1={y(DRAFT)}
            y2={y(DRAFT)}
            stroke="var(--coral)"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
          />
          <polyline
            points={trace(0).join(' ')}
            stroke="var(--accent)"
            strokeWidth="2.5"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          {focus >= 0 && (
            <line
              x1={x(focus)}
              x2={x(focus)}
              y2="76"
              stroke="var(--ink)"
              opacity=".65"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        {focus >= 0 && (
          <i
            style={{
              left: x(focus) / 10 + '%',
              top: (y(depth[at]) / 76) * 100 + '%',
              background: depth[at] < DRAFT ? 'var(--coral)' : 'var(--accent)',
            }}
          />
        )}
      </div>
    </div>
  )
}
