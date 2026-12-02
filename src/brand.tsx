export function Emblem({ size = 48, title = 'LOL WORLDS' }: { size?: number; title?: string }) {
  return (
    <svg
      className="brand-logo"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label={title}
    >
      <rect width="64" height="64" rx="14" fill="#090D16" />
      <circle cx="32" cy="32" r="23" stroke="#C8A96A" stroke-width="2" />
      <path d="M14.5 32a17.5 17.5 0 0 1 35 0" stroke="#50C7D5" stroke-width="1.4" strokeLinecap="round" />
      <path d="M19 44V20h6.2v18.2H36V44H19Z" fill="#E8E3D5" />
      <path
        d="M32.2 20 36.4 38.5 40 25.2 43.6 38.5 47.8 20h-5.1l-2.3 11.2L40 25.2l-1.4 6-2.3-11.2h-4.1Z"
        fill="#C8A96A"
      />
    </svg>
  )
}
