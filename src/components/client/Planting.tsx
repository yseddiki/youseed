import styles from './Planting.module.css'

interface Props {
  /** The three sentences told while the seed grows (tu or vous, from the dictionary). */
  steps: readonly string[]
  /** « Gratuit pour toi » — only when this request cost the client nothing. */
  free?: string
  label: string
}

const PROS = [
  { x: 58, y: 196 },
  { x: 180, y: 206 },
  { x: 302, y: 196 },
]

/**
 * Played once, right after a request is sent: the seed drops into the plan, sprouts, and three roots run to three
 * pros of the trade (anonymous marks: no name, no number). Says « jusqu'à trois », promises no delay. With
 * prefers-reduced-motion the finished drawing shows at once.
 */
export function Planting({ steps, free, label }: Props) {
  return (
    <figure className={styles.figure}>
      <div className={styles.sheet}>
        <svg viewBox="0 0 360 240" role="img" aria-label={label} className={styles.svg}>
          <line x1="16" y1="120" x2="344" y2="120" className={styles.ground} />
          {PROS.map((p, i) => (
            <path
              key={`r${i}`}
              d={`M180,124 C180,${150 + i * 4} ${p.x},${p.y - 44} ${p.x},${p.y - 16}`}
              className={styles.root}
              pathLength={1}
              style={{ ['--i' as string]: i }}
            />
          ))}
          {PROS.map((p, i) => (
            <g key={`p${i}`} className={styles.pro} style={{ ['--i' as string]: i, transformOrigin: `${p.x}px ${p.y}px` }}>
              <rect x={p.x - 16} y={p.y - 16} width="32" height="32" rx="6" className={styles.proBox} />
              <path d={`M${p.x - 7},${p.y + 1} l5,5 l10,-11`} className={styles.proCheck} pathLength={1} />
            </g>
          ))}
          <path d="M180,121 L180,76" className={styles.stem} pathLength={1} />
          <path d="M180,90 C166,90 156,82 154,70 C168,70 178,78 180,90 Z" className={styles.leafLeft} />
          <path d="M180,84 C194,84 206,74 208,62 C192,62 182,72 180,84 Z" className={styles.leafRight} />
          <circle cx="180" cy="122" r="7" className={styles.seed} />
        </svg>
        {free && <span className={styles.free}>{free}</span>}
      </div>
      <ol className={styles.steps}>
        {steps.map((s, i) => (
          <li key={s} style={{ ['--i' as string]: i }}>
            {s}
          </li>
        ))}
      </ol>
    </figure>
  )
}
