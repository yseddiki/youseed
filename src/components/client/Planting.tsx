import styles from './Planting.module.css'

interface Props {
  /** The three sentences told while the seed grows (tu or vous, from the dictionary). */
  steps: readonly string[]
  /** « Gratuit pour toi » — only when this request cost the client nothing. */
  free?: string
  label: string
}

/** Where the seed sits on the plan (the ground line runs through it). */
const SEED = { x: 180, y: 112 }

/**
 * The pros of the trade in the client's region: anonymous badges, no name, no number. The first three are the ones
 * the request links to (« jusqu'à trois »), the others stay drawn in dashes: they saw the request too.
 * `d` is the order in which the wave from the seed reaches them.
 */
const LINKED = [
  { x: 62, y: 192, d: 0 },
  { x: 180, y: 212, d: 1 },
  { x: 298, y: 192, d: 2 },
]
const NEARBY = [
  { x: 30, y: 148, d: 1 },
  { x: 330, y: 148, d: 2 },
  { x: 118, y: 228, d: 0 },
  { x: 242, y: 228, d: 3 },
]

function rootPath(p: { x: number; y: number }) {
  return `M${SEED.x},${SEED.y + 8} C${SEED.x},${SEED.y + 44} ${p.x},${p.y - 52} ${p.x},${p.y - 16}`
}

/**
 * One grower (« nourrisseur ») seen from the front, in a round badge like a mark on a plan: shoulders, head, a
 * site helmet. Drawn at 0,0; the caller places it.
 */
function Grower() {
  return (
    <>
      <circle r="15" className={styles.badge} />
      <path d="M-8.5 10 C-8.5 3.2 -4.6 0.6 0 0.6 C4.6 0.6 8.5 3.2 8.5 10 Z" className={styles.body} />
      <circle cy="-4.6" r="3.7" className={styles.head} />
      <path d="M-4.6 -6.2 C-4.6 -11.4 4.6 -11.4 4.6 -6.2 Z" className={styles.helmet} />
      <rect x="-6.4" y="-6.9" width="12.8" height="1.7" rx="0.85" className={styles.helmet} />
    </>
  )
}

/**
 * Played once, right after a request is sent: the seed drops into the plan and sprouts, a wave goes out to the pros
 * of the trade around it, and the request runs along three roots to up to three of them, who light up. Says « jusqu'à
 * trois », promises no delay. With prefers-reduced-motion the finished drawing shows at once.
 */
export function Planting({ steps, free, label }: Props) {
  return (
    <figure className={styles.figure}>
      <div className={styles.sheet}>
        <svg viewBox="0 0 360 262" role="img" aria-label={label} className={styles.svg}>
          {/* The region, as a zone on the plan. */}
          <rect x="8" y="122" width="344" height="132" rx="10" className={styles.zone} />
          <line x1="16" y1={SEED.y} x2="344" y2={SEED.y} className={styles.ground} />

          {/* The wave that tells every pro of the trade around. */}
          {[0, 1].map((i) => (
            <circle key={`w${i}`} cx={SEED.x} cy={SEED.y} r="150" className={styles.wave} style={{ ['--i' as string]: i }} />
          ))}

          {NEARBY.map((p, i) => (
            <g key={`n${i}`} transform={`translate(${p.x} ${p.y})`}>
              <g className={`${styles.grower} ${styles.idle}`} style={{ ['--d' as string]: p.d }}>
                <Grower />
              </g>
            </g>
          ))}

          {LINKED.map((p, i) => (
            <g key={`r${i}`} style={{ ['--i' as string]: i }}>
              <path d={rootPath(p)} className={styles.root} pathLength={1} />
              <path d={rootPath(p)} className={styles.pulse} pathLength={1} />
            </g>
          ))}

          {LINKED.map((p, i) => (
            <g key={`l${i}`} transform={`translate(${p.x} ${p.y})`}>
              <g className={`${styles.grower} ${styles.idle}`} style={{ ['--d' as string]: p.d }}>
                <Grower />
              </g>
              <g className={`${styles.grower} ${styles.linked}`} style={{ ['--i' as string]: i }}>
                <Grower />
                <g transform="translate(11 -11)" className={styles.tick}>
                  <circle r="5.6" className={styles.tickDot} />
                  <path d="M-2.6 0.2 l1.8 1.8 l3.4 -3.6" className={styles.tickMark} />
                </g>
              </g>
            </g>
          ))}

          <path d={`M${SEED.x},${SEED.y + 1} L${SEED.x},${SEED.y - 44}`} className={styles.stem} pathLength={1} />
          <path d="M180,92 C166,92 156,84 154,72 C168,72 178,80 180,92 Z" className={styles.leafLeft} />
          <path d="M180,85 C194,85 206,75 208,63 C192,63 182,73 180,85 Z" className={styles.leafRight} />
          <circle cx={SEED.x} cy={SEED.y} r="9" className={styles.halo} />
          <circle cx={SEED.x} cy={SEED.y} r="6.5" className={styles.seed} />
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
