interface LogoProps {
  /** `light` = on indigo backgrounds. */
  tone?: 'dark' | 'light'
  showWord?: boolean
  size?: number
}

export function LogoMark({ tone = 'dark', size = 32 }: { tone?: 'dark' | 'light'; size?: number }) {
  const left = tone === 'light' ? '#FFFFFF' : 'var(--indigo)'
  const right = tone === 'light' ? 'var(--pollen)' : 'var(--leaf)'
  const stem = tone === 'light' ? '#FFFFFF' : 'var(--ink)'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M32 36C18 34 9 24 8 9c14 0 24 9 24 27Z" fill={left} />
      <path d="M32 36c14-2 23-12 24-27-14 0-24 9-24 27Z" fill={right} />
      <rect x="29" y="30" width="6" height="20" rx="3" fill={stem} />
      <ellipse cx="32" cy="53.5" rx="8.5" ry="6.5" fill="var(--pollen)" />
    </svg>
  )
}

export function Logo({ tone = 'dark', showWord = true, size = 32 }: LogoProps) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.28 }}>
      <LogoMark tone={tone} size={size} />
      {showWord && (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontStretch: 'var(--display-stretch)',
            fontWeight: 800,
            fontSize: size * 0.66,
            letterSpacing: '-0.02em',
            color: tone === 'light' ? '#FFFFFF' : 'var(--ink)',
          }}
        >
          youseed
        </span>
      )}
    </span>
  )
}
