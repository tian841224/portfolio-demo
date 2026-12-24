const paths = {
  menu: 'M3 5h18M3 12h18M3 19h18',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  clear: 'M6 6l12 12M18 6 6 18',
  filters: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  arrow: 'M5 19 19 5M6 5h13v13',
  plus: 'M12 4v16M4 12h16',
  right: 'M2 12h20m-7-7 7 7-7 7',
  down: 'm6 9 6 6 6-6',
}

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
