const icons = {
  moon: <path d="M21 13.3A9.3 9.3 0 0 1 10.7 3 9.3 9.3 0 1 0 21 13.3Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </>
  ),
  star: <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1Z" />,
  waves: <path d="M2 6q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 18q2-3 5 0t5 0 5 0 5 0" />,
  layers: <path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5" />,
  undo: <path d="M9 4 3 10l6 6M4 10h11a6 6 0 0 1 0 12" />,
  shuffle: (
    <path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-7q2-2 3-2h3m-3-3 3 3-3 3" />
  ),

  sonar: (
    <>
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="10" />
    </>
  ),
  route: (
    <>
      <circle cx="5" cy="18" r="2.5" />
      <circle cx="19" cy="6" r="2.5" />
      <path d="M7.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7.5" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9 9a3 3 0 1 1 5 2.3c-1.5 1-2 1.3-2 2.7m0 3h.01" />
    </>
  ),
  reset: <path d="M3 5v6h6M3 11a9 9 0 1 1 2 7" />,
  ship: <path d="M12 2v13M9 14H3L9 5zm6 0h6l-6-9zM2 17h20l-4 4H6z" />,
  next: <path d="M3 12h18m-7-7 7 7-7 7" />,
  close: <path d="m5 5 14 14M5 19 19 5" />,
}
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}
