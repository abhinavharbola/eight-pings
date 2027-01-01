export function Flight() {
  return (
    <svg
      className="headland flight"
      viewBox="0 0 400 154"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky-rescue" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset=".98" stopColor="var(--horizon)" />
        </linearGradient>
        <linearGradient id="water-rescue" x2="0" y2="1">
          <stop stopColor="#268293" />
          <stop offset="1" stopColor="#082b4a" />
        </linearGradient>
      </defs>
      <path fill="url(#sky-rescue)" d="M0 0h400v104H0z" />
      <circle cx="120" cy="84" r="54" fill="#fffbe0" opacity=".13" />
      <circle cx="120" cy="84" r="33" fill="var(--sun)" />
      <path
        fill="#fff3dd"
        opacity=".54"
        d="M0 56h121l-48-5-47 2ZM75 68h109l-42-2-12-3-19 3ZM300 34h100V17l-40 5-17 9Z"
      />
      <path
        fill="#507790"
        d="M0 50 50 65 66 64 110 95 161 77 185 84 209 77 282 98 317 62 336 68 388 51 400 55V105H0"
      />
      <path
        fill="#21526b"
        d="M0 61 29 63 67 83 92 87 135 104H0ZM185 105l25-10 38-2 51-14 20 3 40-16 41-5v44Z"
      />
      <path
        fill="#103b52"
        d="M0 80 18 75 67 94 104 99 116 105H0ZM250 104l59-9 13-7 25-2 26-10 27-3v34Z"
      />
      <path d="M0 100h400v54H0z" fill="url(#water-rescue)" />
      {Array.from({ length: 98 }, (_, i) => (
        <rect
          key={i}
          x={(i * 79) % 400}
          y={102 + ((i * 23) % 52)}
          width={4 + (i % 22)}
          height={1}
          fill="#bdf8fd"
          opacity=".32"
        />
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <rect
          key={i}
          x={93 + ((i * 17) % 35)}
          y={101 + i * 3}
          width={28 - i}
          height="1.3"
          fill="var(--sun)"
          opacity={0.9 - 0.04 * i}
        />
      ))}
      <g className="chopper">
        <path d="M274 68 148 135 236 136Z" fill="#fff7bc" opacity=".36" />
        <g transform="translate(276 47) rotate(-6)">
          <path
            d="M-27 0H-9V-9H9V1L-9 3ZM-12-10v-8"
            stroke="#092c42"
            strokeWidth="3"
            fill="#113b50"
          />
          <path d="M-76-18H53" stroke="#0b2d3e" strokeWidth="2.7" strokeLinecap="round" />
          <path
            d="M-45 12Q-39-4-20-4L11-3 26 7 71-5 80-21 85-21 80 0 24 16 9 26H-22Q-58 23-45 12Z"
            fill="#fe7045"
            stroke="#12384f"
            strokeWidth="1.5"
          />
          <path d="M-41 12Q-34 0-24 0h5l-3 12ZM-16 0H-4v12h-14ZM0 0H13l6 10-19 2Z" fill="#0b3a54" />
          <path d="M-45 16H20L10 22H-35ZM45 3l6-2v6l-6 2Z" fill="#fff0ce" />
          <path d="M-22 25v6M9 25v6M-37 29l4 3h54" stroke="#092c42" strokeWidth="2.5" fill="none" />
          <circle cx="77" cy="-3" r="11" fill="none" stroke="#10324c" strokeWidth="1.8" />
          <path d="M69-10 85 4M70 5 84-11" stroke="#10324c" strokeWidth="2" />
        </g>
      </g>
      <g transform="translate(174 124)">
        <ellipse cy="5" rx="18" ry="3" fill="#09253b" />
        <path d="M-15 0Q0-7 15 0L11 5H-11Z" fill="#ff8944" />
        <path stroke="#0e3349" strokeWidth="2" d="M0-3v-8M-5-8l5 4 6-9" />
        <circle cy="-10" r="3" fill="#132d41" />
        <circle r="20" cy="-6" fill="none" stroke="#fff3b3" className="beacon" />
      </g>
    </svg>
  )
}
