const icons = {
  moon: <path d="M20.8 13.1A8.9 8.9 0 0 1 10.9 3.2a9.1 9.1 0 1 0 9.9 9.9Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  scholar: <><path d="m2 10 10-6 10 6-10 6-10-6Zm5 3v4a8 8 0 0 0 10 0v-4m4-2v6" /></>,
  github: <><circle cx="12" cy="12" r="9" /><path d="M9 19v-2c-1.9.5-2.6-.9-3-1.5m9 3.5v-2.5c0-.6-.1-1.1-.5-1.5 1.9-.2 3.5-.9 3.5-3.5 0-.8-.3-1.4-.8-2 .1-.5.2-1.3-.2-2-.8 0-1.6.5-2.2 1a9.5 9.5 0 0 0-5.6 0 4.7 4.7 0 0 0-2.2-1c-.4.7-.3 1.5-.2 2-.5.6-.8 1.2-.8 2 0 2.6 1.6 3.3 3.5 3.5-.4.4-.5.9-.5 1.5V19" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  zoom: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 4 4m-12-9h6m-3-3v6" /></>,
  previous: <path d="m14 6-6 6 6 6" />,
  next: <path d="m10 6 6 6-6 6" />,
  external: <path d="M13 5h6v6m0-6-9 9m7-1v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5" />,
}

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {icons[name]}
    </svg>
  )
}
