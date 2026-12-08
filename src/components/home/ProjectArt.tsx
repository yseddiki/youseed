/**
 * One flat scene per ready-made project, drawn in the brand's colours (ink strokes, paper, pollen, leaf, bloom),
 * on the packet colour of its trade. It fills the card until a real photograph (/photos/projets/<id>.jpg) is
 * dropped in, which is laid on top of it. Decorative: the card's title says what it is.
 */
type Props = { id: string }

const S = { stroke: 'var(--ink)', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export function ProjectArt({ id }: Props) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {/* The ground line every scene stands on. */}
      <rect x="-10" y="168" width="340" height="50" fill="var(--line)" />
      {SCENES[id] ?? SCENES.default}
    </svg>
  )
}

const SCENES: Record<string, React.ReactNode> = {
  sapin: (
    <g {...S}>
      <path d="M160 30 L206 92 H186 L220 136 H100 L134 92 H114 Z" fill="var(--leaf)" />
      <path d="M160 18 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1 Z" fill="var(--pollen)" />
      <circle cx="146" cy="84" r="5" fill="var(--bloom)" />
      <circle cx="178" cy="112" r="5" fill="var(--pollen)" />
      <circle cx="134" cy="124" r="5" fill="var(--paper)" />
      <rect x="140" y="136" width="40" height="34" rx="4" fill="var(--clay)" />
      <rect x="226" y="132" width="38" height="38" rx="4" fill="var(--bloom)" />
      <path d="M245 132 V170 M226 150 H264" />
      <rect x="62" y="144" width="30" height="26" rx="4" fill="var(--paper)" />
      <path d="M77 144 V170" />
    </g>
  ),
  haies: (
    <g {...S}>
      <rect x="40" y="70" width="240" height="100" rx="34" fill="var(--leaf-deep)" />
      <path d="M70 100 q10 -10 20 0 M120 92 q10 -10 20 0 M180 104 q10 -10 20 0 M230 94 q10 -10 20 0 M96 136 q10 -10 20 0 M200 140 q10 -10 20 0" fill="none" stroke="var(--paper)" />
      <g transform="translate(212 40) rotate(28)">
        <rect x="-6" y="0" width="12" height="64" rx="4" fill="var(--paper)" />
        <rect x="-8" y="62" width="16" height="34" rx="6" fill="var(--pollen)" />
      </g>
      <g transform="translate(236 40) rotate(-14)">
        <rect x="-6" y="0" width="12" height="64" rx="4" fill="var(--paper)" />
        <rect x="-8" y="62" width="16" height="34" rx="6" fill="var(--pollen)" />
      </g>
    </g>
  ),
  pac: (
    <g {...S}>
      <rect x="20" y="20" width="160" height="150" fill="var(--paper)" />
      <path d="M20 60 H180 M20 100 H180 M20 140 H180 M70 20 V60 M130 60 V100 M70 100 V140 M130 140 V170" fill="none" stroke="var(--line-strong)" strokeWidth="2" />
      <rect x="168" y="96" width="132" height="74" rx="8" fill="var(--paper)" />
      <circle cx="210" cy="133" r="26" fill="var(--air)" />
      <path d="M210 133 l-14 -12 M210 133 l18 -6 M210 133 l-2 18" />
      <circle cx="210" cy="133" r="5" fill="var(--ink)" />
      <path d="M252 112 H284 M252 124 H284 M252 136 H284 M252 148 H284" />
      <path d="M100 140 C 100 120, 140 120, 168 120" fill="none" />
      <circle cx="268" cy="62" r="14" fill="var(--pollen)" />
    </g>
  ),
  toiture: (
    <g {...S}>
      <path d="M40 110 L160 34 L280 110 Z" fill="var(--clay)" />
      <path d="M70 92 H250 M100 72 H220 M130 54 H190" fill="none" stroke="var(--ink-faint)" />
      <rect x="62" y="110" width="196" height="60" fill="var(--paper)" />
      <rect x="140" y="128" width="40" height="42" fill="var(--pollen)" />
      <rect x="84" y="124" width="34" height="26" fill="var(--air)" />
      <rect x="202" y="124" width="34" height="26" fill="var(--air)" />
      <path d="M260 170 L296 60 M282 170 L318 60 M266 150 H288 M273 128 H295 M280 106 H302 M287 84 H309" fill="none" />
    </g>
  ),
  solaire: (
    <g {...S}>
      <circle cx="270" cy="44" r="20" fill="var(--pollen)" />
      <path d="M270 12 V4 M302 44 H310 M293 21 l6 -6 M247 21 l-6 -6" />
      <path d="M30 118 L150 40 L270 118 Z" fill="var(--clay)" />
      <path d="M92 96 L150 58 L208 96 Z" fill="var(--indigo-deep)" />
      <path d="M121 77 L179 77 M110 86 H190 M150 58 V96 M131 70 L121 96 M169 70 L179 96" stroke="var(--paper)" strokeWidth="2" fill="none" />
      <rect x="52" y="118" width="196" height="52" fill="var(--paper)" />
      <rect x="132" y="132" width="36" height="38" fill="var(--leaf)" />
    </g>
  ),
  fuite: (
    <g {...S}>
      <rect x="40" y="110" width="200" height="60" rx="6" fill="var(--paper)" />
      <path d="M90 110 V70 a20 20 0 0 1 20 -20 H170 a20 20 0 0 1 20 20 V84" fill="none" strokeWidth="14" stroke="var(--ink)" />
      <path d="M90 110 V70 a20 20 0 0 1 20 -20 H170 a20 20 0 0 1 20 20 V84" fill="none" strokeWidth="8" stroke="var(--air)" />
      <path d="M190 96 c -8 12, -8 20, 0 22 c 8 -2, 8 -10, 0 -22 Z" fill="var(--water)" />
      <path d="M208 128 c -6 9, -6 15, 0 16 c 6 -1, 6 -7, 0 -16 Z" fill="var(--water)" />
      <g transform="translate(260 56) rotate(38)">
        <rect x="-7" y="0" width="14" height="90" rx="6" fill="var(--indigo)" />
        <path d="M-18 0 a18 18 0 0 1 36 0 l-8 0 l0 -10 l-20 0 l0 10 Z" fill="var(--indigo)" />
      </g>
    </g>
  ),
  demenagement: (
    <g {...S}>
      <rect x="40" y="110" width="80" height="60" fill="var(--carton)" />
      <rect x="120" y="110" width="80" height="60" fill="var(--carton)" />
      <rect x="70" y="56" width="90" height="54" fill="var(--carton-light)" />
      <path d="M80 110 V128 M160 110 V128 M115 56 V74" stroke="var(--pollen)" strokeWidth="6" />
      <rect x="214" y="84" width="76" height="86" rx="6" fill="var(--paper)" />
      <path d="M232 170 V104 H272 V170" fill="var(--air)" />
      <circle cx="244" cy="174" r="10" fill="var(--ink)" />
      <circle cx="278" cy="174" r="10" fill="var(--ink)" />
    </g>
  ),
  default: (
    <g {...S}>
      <ellipse cx="160" cy="150" rx="22" ry="16" fill="var(--pollen)" transform="rotate(-15 160 150)" />
      <path d="M160 140 V80" fill="none" />
      <path d="M160 80 c -30 -10, -34 -40, -10 -56 c 18 16, 22 40, 10 56 Z" fill="var(--leaf)" />
    </g>
  ),
}
