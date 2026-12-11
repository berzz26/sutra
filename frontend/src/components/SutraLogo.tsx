export function SutraLogo({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="sutra-logo-svg"
    >
      <path
        d="M19 6.5H10.5C7.74 6.5 5.5 8.74 5.5 11.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M5 17.5H13.5C16.26 17.5 18.5 15.26 18.5 12.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.4" fill="var(--accent)" />
    </svg>
  )
}
