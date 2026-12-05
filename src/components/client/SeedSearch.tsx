import styles from './SeedSearch.module.css'

interface Props {
  /** Pros of the trade and zone told about the request (e-mail « à prendre »). */
  notified: number
  /** Pros who took it (or were given it): up to three. */
  taken: number
  /** Zone name, shown under the seed. */
  zone: string
  /** Play the planting once (back from the payment); otherwise the picture stands still. */
  animate: boolean
  label: string
}

const SLOTS = 8
const CX = 160
const CY = 128

/** Where the pros stand around the seed: the three places first (either side of the sprout), then the others. */
function spot(i: number) {
  const angles = [-28, -152, 18, 162, -62, -118, 52, 128]
  const a = (angles[i % angles.length] * Math.PI) / 180
  const r = i < 3 ? 92 : 112
  return { x: CX + Math.cos(a) * r * 1.25, y: CY + Math.sin(a) * r * 0.78 }
}

/**
 * The request as a seed planted in the client's zone, with roots towards the pros: solid to those who took it,
 * dotted to those who saw it. Drawn in the brand's colours; the planting plays only when `animate` and motion is allowed.
 */
export function SeedSearch({ notified, taken, zone, animate, label }: Props) {
  const seen = Math.max(taken, Math.min(SLOTS, notified))
  const dots = Array.from({ length: seen }, (_, i) => ({ ...spot(i), taken: i < taken }))
  return (
    <figure className={styles.figure} data-animate={animate || undefined}>
      <svg viewBox="0 0 320 230" role="img" aria-label={label} className={styles.svg}>
        <ellipse cx={CX} cy={CY + 6} rx="150" ry="86" className={styles.zone} />
        {dots.map((d, i) => {
          const mid = `${(CX + d.x) / 2 + (d.x > CX ? -14 : 14)},${(CY + d.y) / 2 + 18}`
          return (
            <g key={i} style={{ ['--i' as string]: i }}>
              <path d={`M${CX},${CY + 8} Q${mid} ${d.x},${d.y}`} className={d.taken ? styles.root : styles.rootFaint} pathLength={1} />
              <circle cx={d.x} cy={d.y} r={d.taken ? 9 : 5} className={d.taken ? styles.pro : styles.proFaint} />
            </g>
          )
        })}
        <g className={styles.seedGroup}>
          <path d={`M${CX},${CY + 2} C${CX - 2},${CY - 14} ${CX + 2},${CY - 22} ${CX},${CY - 30}`} className={styles.stem} />
          <path d={`M${CX},${CY - 22} C${CX - 16},${CY - 34} ${CX - 26},${CY - 22} ${CX - 22},${CY - 14} C${CX - 14},${CY - 12} ${CX - 4},${CY - 16} ${CX},${CY - 22}Z`} className={styles.leaf} />
          <path d={`M${CX},${CY - 28} C${CX + 14},${CY - 42} ${CX + 26},${CY - 32} ${CX + 22},${CY - 24} C${CX + 14},${CY - 20} ${CX + 4},${CY - 22} ${CX},${CY - 28}Z`} className={styles.leaf} />
          <ellipse cx={CX} cy={CY + 8} rx="11" ry="8" className={styles.seed} />
        </g>
        <text x={CX} y={CY + 40} textAnchor="middle" className={styles.zoneName}>
          {zone}
        </text>
      </svg>
    </figure>
  )
}
