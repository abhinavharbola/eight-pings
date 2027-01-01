export function Headland() {
  return (
    <svg
      className="headland"
      viewBox="0 0 400 158"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset=".68" stopColor="var(--horizon)" />
        </linearGradient>
        <linearGradient id="sea" x2="0" y2="1">
          <stop stopColor="#498c9c" />
          <stop offset="1" stopColor="#0c3855" />
        </linearGradient>
        <linearGradient id="beam">
          <stop stopColor="#ffe39a" stopOpacity="0" />
          <stop offset="1" stopColor="#fff3b8" stopOpacity=".8" />
        </linearGradient>
        <radialGradient id="glint">
          <stop stopColor="#fff8b9" />
          <stop offset="1" stopColor="#ffb655" stopOpacity="0" />
        </radialGradient>
        <path id="pine" d="M0 0l-7 1 4-8-3 1 4-8-2 1 4-14 4 14-2-1 4 8-3-1 4 8Z" />
      </defs>
      <rect width="400" height="158" fill="url(#sky)" />
      <circle cx="222" cy="76" r="46" fill="#fffbc4" opacity=".12" />
      <circle cx="222" cy="76" r="29" fill="var(--sun)" />
      <g fill="#fff4cf" opacity=".53">
        <path d="M7 44h153l-42-3-9-4-23 1-8-4-16 1-10 5ZM93 60h121l-21-2-6-3-25-1-5 3ZM237 27h57l-16-3-26 1Z" />
        <path d="M186 71h72l-14-2h-46ZM340 45h60V33l-18-1-12 9Z" />
      </g>
      <g className="starscape" fill="white">
        {Array.from({ length: 38 }, (_, i) => (
          <circle key={i} cx={(i * 107) % 400} cy={(i * i * 13) % 72} r={i % 4 === 0 ? 1 : 0.58} />
        ))}
      </g>
      <path
        fill="#648798"
        d="M0 81 42 61 56 62 77 56 115 76 145 62 180 81 198 79 226 96 269 69 281 72 325 48 400 70V116H0"
      />
      <path
        fill="#33617b"
        d="m0 61 38 6 28 13 19-3 29 6 28 3 30 12 33 3 7 13H0ZM185 107l43-16 23-2 31-8 43-19 33 6 42-25v75Z"
      />
      <path fill="#1a465d" d="m0 71 36 3 42 14 18 3 22 9 23 3 20 8H0ZM244 110l51-21 42-4 63-22v49Z" />
      <path fill="url(#sea)" d="M0 107h400v51H0z" />
      {Array.from({ length: 85 }, (_, i) => (
        <rect
          key={i}
          x={(i * 89) % 400}
          y={108 + ((i * i * 7) % 49)}
          width={4 + (i % 20)}
          height={1}
          fill="#94e4da"
          opacity=".36"
        />
      ))}
      {Array.from({ length: 20 }, (_, i) => (
        <rect
          key={i}
          x={194 + ((i * 13) % 32)}
          y={108 + i * 2.6}
          width={38 - i}
          height={1.5}
          fill="var(--sun)"
          opacity={0.86 - i * 0.034}
        />
      ))}
      <g fill="#112f42">
        <path d="M0 82 38 91 44 97 67 99 73 105 105 110 111 114H0ZM400 74l-34 17-23-3-17 8-36 1-8 8-19 2-8 8-17 5 162 6Z" />
        {Array.from({ length: 24 }, (_, i) => (
          <use
            href="#pine"
            key={i}
            transform={
              'translate(' +
              (i < 12 ? i * 5 : 340 + 5 * (i - 12)) +
              ' ' +
              (i < 12 ? 86 + i * 1.7 : 97 - (i - 12) * 1.1) +
              ') scale(' +
              (0.25 + ((i * 17) % 13) / 14) +
              ')'
            }
          />
        ))}
      </g>
      <g transform="translate(312 40)">
        <path d="M-13 60-6 5H6L13 60Z" fill="#fff0ce" />
        <path d="M-10 36h20l-1-12H-9Z" fill="#db562f" />
        <path d="M4 5h2l7 55H3Z" fill="#784f4f" opacity=".4" />
        <path d="M-10 5H10v5H-10ZM-7 4V-8H7V4ZM-10-8 0-16 10-8ZM-3 60V47h6v13Z" fill="#122e41" />
        <path d="M-5-6H5V3H-5Z" fill="#ffef94" />
        <path d="M-13 4V1h26v4M0-13v-8" stroke="#163249" fill="none" />
        <path d="M-2-3-200-29v54L-2 0Z" fill="url(#beam)" className="beam" />
        <circle cy="-2" r="18" fill="url(#glint)" className="beam" />
      </g>
      <path fill="#ffd7a2" d="M322 98V84h24v14Z" />
      <path d="M318 85l7-9h16l8 9Z" fill="#a6452e" />
      <path
        d="M0 130 42 145 100 158H0ZM400 109 355 119 330 132 318 132 262 158H400Z"
        fill="#092537"
      />
      <g fill="none" stroke="#112f42" strokeWidth="1.6">
        <path d="M124 49q6-2 10 4 3-6 10-6M144 39q5-1 7 3 4-5 8-4M153 56q4-1 7 3 2-5 7-5" />
      </g>
      <path d="M130 126h32l-6 5h-22Z" fill="#092537" />
      <path d="M147 123V93l-15 30ZM150 123v-21l10 21Z" fill="#ffefd1" />
    </svg>
  )
}
