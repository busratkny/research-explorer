const iconPaths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  library: <><path d="M5 3.5h14a1 1 0 0 1 1 1V21l-8-4-8 4V4.5a1 1 0 0 1 1-1Z" /><path d="M8 8h8M8 11h8" /></>,
  analytics: <><path d="M4 20V11M10 20V4M16 20v-7M22 20H2" /></>,
  document: <><path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5V8h4M8 12h8M8 16h8" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  citation: <><path d="M8.5 11H4.8A1.8 1.8 0 0 0 3 12.8v4.4A1.8 1.8 0 0 0 4.8 19h3.4a1.8 1.8 0 0 0 1.8-1.8v-4.8A4.4 4.4 0 0 0 5.6 8" /><path d="M20.5 11h-3.7a1.8 1.8 0 0 0-1.8 1.8v4.4a1.8 1.8 0 0 0 1.8 1.8h3.4a1.8 1.8 0 0 0 1.8-1.8v-4.8A4.4 4.4 0 0 0 17.6 8" /></>,
  access: <><circle cx="12" cy="12" r="9" /><path d="M3.5 12h17M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  back: <><path d="m14.5 5-7 7 7 7" /><path d="M8 12h13" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></>,
}

function Icon({ name, size = 20, filled = false, ...props }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...props}
    >
      {iconPaths[name] || iconPaths.document}
    </svg>
  )
}

export default Icon
