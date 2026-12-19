const paths = {
  upRight: 'M5 19 19 5M5 5h14v14',
  down: 'M12 3v18m-7-7 7 7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  close: 'M5 5l14 14M19 5 5 19',
  menu: 'M3 8h18M3 16h18',
  plus: 'M4 12h16M12 4v16',
  mic: 'M9 5a3 3 0 016 0v6a3 3 0 01-6 0zM5 10v1a7 7 0 0014 0v-1M12 18v4m-4 0h8',
  mail: 'M2 5h20v14H2zM2 5l10 8L22 5',
  github:
    'M9 22v-3.6c-3 .9-3.9-1.2-3.9-1.2-.6-1.6-1.6-2-1.6-2M15 22v-4c0-1-.3-1.7-.7-2.1 3.4-.4 6.7-1.6 6.7-7a5.4 5.4 0 00-1.5-3.7c.2-.8.2-2.1-.2-3.2-1.8-.2-3.6 1.1-4.1 1.4a15 15 0 00-6.4 0C8.3 3.1 6.5 1.8 4.7 2c-.4 1.1-.4 2.4-.2 3.2A5.4 5.4 0 003 8.9c0 5.4 3.3 6.6 6.7 7-.4.4-.7 1.1-.7 2.1',
  linkedin: 'M4 8v12M4 3v.4M9 20V8h4v2c1-3 8-4 8 3v7M13 20v-6c0-3 4-3 4 0v6',
  clear: 'M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  copy: 'M8 8h12v13H8zM4 16V3h12',
}
export default function Icon({ name, size = 19 }) {
  return (
    <svg
      width={size}
      height={size}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={name === 'linkedin' ? 2.8 : 1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
