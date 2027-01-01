const icons = {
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
